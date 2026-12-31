// 第五轮：提现按单号和最新状态流转、后台资金权限、隐藏成员后的选人和已读名单、甲乙品牌的钱包分开
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...a) => { await k.tap('演示'); for (const t of a) await k.tap(t); await k.tap('收起'); };
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); await p.setViewportSize(size ? { width: size[0], height: size[1] } : { width: WEB[0], height: WEB[1] }); return k.on(p); };
const DLG = '[role=dialog]', dlg = k => k.p.locator(DLG).last().innerText(), js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(90); };
const part = (k, t) => k.tap(t, { has: 1, in: '.po-tabs' }), pick = (k, n = '宁远') => k.css(`.adm-q button:has-text("${n}")`);
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true);
/* 我这张提现单、余额、账单条数，都从 App 用的同一处读 */
const now = k => js(k, () => { const r = Payout.req(); return [r.id, r.st, r.slip || '', Payout.BAL, Acct.bills().filter(b => b.id === r.id).map(b => b.st).join()].join('|'); });
const orders = async (k, who = '宁远') => { await k.open('admin/AdmWithdraw.html'); await pick(k, who); };
const bill = async (k, no) => { await k.fill('付款流水号', no); await k.tap('上传付款回单'); await k.tap('已经转好，确认打款'); };
/* 从审核一路走到打款，宁远绑的是银行卡，不用看收款码 */
const payAll = async (k, no) => { await orders(k); await k.tap('审核通过'); await part(k, '待打款'); await pick(k); await bill(k, no); await k.tap('确认打款'); };
const toPay = async k => { await k.tap('审核通过'); await part(k, '待打款'); await pick(k); };
const again = async k => { await k.open('app/Withdraw.html?clean=1'); await k.tap('提现 500.00 元'); await k.tap('确认提现'); await k.p.locator('.k-pin input').first().fill('123456'); await k.wait(250); };

/* ---------- 01 提现按单号和最新状态 ---------- */
for (const [name, deaf] of [['收到通知', null], ['没收到通知', DEAF]])
  test('五轮01 旧的驳回弹窗：单子已经打款，不能驳回也不能退款（' + name + '）', WEB, async k => {
    await k.as('fin'); const a = await tab(k, null, deaf); await orders(a); await a.tap('驳回'); await payAll(k, 'DEMO-A1'); const was = await now(k); ok(/\|done\|DEMO-A1\|128650\|/.test(was), '没有打款：' + was);
    await front(a); if (deaf) await a.tap('确认驳回'); const t = await dlg(a); ok(t.includes('这张单已经变了') && t.includes('已打款') && t.includes('DEMO-A1'), '没有提示重新核对：' + t); eq(await a.p.getByRole('button', { name: '确认驳回' }).count(), 0, '还能确认驳回'); eq(await now(a), was, '数据');
    await a.tap('重新核对'); ok((await a.p.locator('.po-tabs [aria-selected=true]').innerText()).includes('已结束') && await a.has('DEMO-A1'), '没有带到这张单');
  });
for (const [name, deaf] of [['收到通知', null], ['没收到通知', DEAF]])
  test('五轮01 旧的退回弹窗：单子已经打款，不能退回零钱（' + name + '）', WEB, async k => {
    await k.as('acc'); const a = await tab(k, null, deaf); await orders(a); await toPay(a); await a.tap('没转成功'); await k.open('admin/AdmPayout.html'); await pick(k); await bill(k, 'DEMO-A2'); await k.tap('确认打款'); const was = await now(k); ok(was.includes('|done|DEMO-A2|128650|'), '没有打款：' + was);
    await front(a); if (deaf) await a.tap('退回零钱'); ok((await dlg(a)).includes('这张单已经变了'), '没有提示重新核对'); eq(await a.p.getByRole('button', { name: '退回零钱' }).count(), 0, '还能退回'); eq(await now(a), was, '数据');
  });
for (const who of ['fin', 'acc'])
  test('五轮01 打款后又提了一笔：旧弹窗动不了新单（' + (who === 'fin' ? '财务主管' : '财务') + '）', WEB, async k => {
    await k.as(who); const a = await tab(k, null, DEAF), b = await tab(k); await orders(a); await a.tap('驳回'); await orders(b); await b.tap('驳回'); await payAll(k, 'DEMO-A3'); const old = (await now(k)).split('|')[0], u = await tab(k, APP); await again(u); const was = await now(u); ok(/\|a\|\|78650\|/.test(was) && !was.startsWith(old), '没有提出新单：' + was);
    await front(a); await a.tap('确认驳回'); ok((await dlg(a)).includes(old), '说的不是原来那张单'); eq(await now(a), was, '旧画面改了新单');
    await front(b); ok((await dlg(b)).includes('这张单已经变了') && (await dlg(b)).includes(old), '收到通知的旧弹窗换成了新单'); eq(await now(b), was, '新单变了'); eq(await js(b, id => { const r = Payout.find(id); return r.st + r.slip; }, old), 'doneDEMO-A3', '旧单变了');
  });
test('五轮01 旧的审核和打款画面也一样：驳回过的单不能再通过、不能再打款', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF), b = await tab(k, null, DEAF); await orders(a); await orders(b); await toPay(b); await k.open('admin/AdmPayout.html'); await pick(k); await k.tap('没转成功'); await bill(b, 'DEMO-A4'); await k.tap('退回零钱'); const was = await now(k); ok(was.includes('|back||178650|'), '没有退回：' + was);
  await a.p.bringToFront(); await a.tap('审核通过'); ok((await dlg(a)).includes('打款失败，已退回') || (await dlg(a)).includes('已退回'), '旧画面还能通过'); eq(await now(a), was, '通过'); await b.p.bringToFront(); await b.tap('确认打款'); ok((await dlg(b)).includes('这张单已经变了'), '旧画面还能打款'); eq(await now(b), was, '打款');
});
test('五轮01 重复确认只算一次，钱只退一次', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); await orders(a); await a.tap('驳回'); await orders(k); await k.tap('驳回'); await k.p.getByRole('button', { name: '确认驳回' }).dblclick().catch(() => {}); await k.wait(80); const was = await now(k); ok(was.includes('|rej||178650|'), '驳回：' + was); await a.p.bringToFront(); await a.tap('确认驳回'); eq(await now(a), was, '第二次驳回');
  eq(await js(k, async () => { const id = Payout.req().id, r = []; for (const f of ['a', 'p', 'rej', 'done', 'back']) for (const t of ['a', 'p', 'rej', 'done', 'back']) if ((await Payout.act(id, f, t, { slip: 'DEMO-W', from: '打款账户 B' })).ok) r.push(f + t); return r.join(); }), '', '结束的单还能动');
});
test('五轮01 只允许这几种走法', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html'); eq(await js(k, async () => { const S = ['a', 'p', 'done', 'rej', 'back'], r = []; for (const f of S) for (const t of S) { Payout.set({ st: f }); if ((await Payout.act(Payout.req().id, f, t, { slip: 'DEMO-W', from: '打款账户 B' })).ok) r.push(f + '>' + t); } return r.join(); }), 'a>p,a>rej,p>done,p>back', '走法'); eq(await js(k, async () => !!(await Payout.act('NO-SUCH', 'a', 'p')).ok), false, '没有的单号');
});
test('五轮01 正常的审核、出款、驳回、退回都能走完，余额和账单跟着对', WEB, async k => {
  await k.as('fin'); await payAll(k, 'DEMO-B1'); ok(await k.has('已打款：宁远'), '没有打款'); ok((await now(k)).endsWith('|done|DEMO-B1|128650|已到账') || (await now(k)).includes('|done|DEMO-B1|128650|'), '打款后：' + await now(k));
  const u = await tab(k, APP); await u.open('app/WithdrawDone.html?clean=1'); ok(await u.has('已转出'), 'App 没有跟着变'); await again(u); await front(k); await orders(k); await toPay(k); await k.tap('没转成功'); await k.tap('退回零钱'); ok((await now(k)).includes('|back||128650|'), '退回后：' + await now(k)); await front(u); ok(await u.has('银行退回，没有转成功'), 'App 看不到退回');
  await again(u); await front(k); await orders(k); await k.tap('驳回'); await k.fill('补充说明（用户能看到）', '请换卡'); await k.tap('确认驳回'); ok((await now(k)).includes('|rej||128650|'), '驳回后：' + await now(k)); await front(u); ok(await u.has('请换卡'), 'App 看不到原因');
});
test('五轮01 其他用户的单同样处理：另一边打过款，旧弹窗不能退回，刷新后还在', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); for (const t of [a, k]) { await t.open('admin/AdmPayout.html'); await pick(t, '何建军'); } await a.tap('没转成功'); await k.p.bringToFront(); await bill(k, 'DEMO-HE'); await k.tap('确认打款'); await a.p.bringToFront(); await a.tap('退回零钱'); ok((await dlg(a)).includes('DEMO-HE'), '没有提示重新核对'); await a.p.reload(); await a.wait(120); eq(await a.p.locator('.adm-q button:has-text("何建军")').count(), 0, '又回到待打款'); await part(a, '已结束'); await pick(a, '何建军'); ok(await a.has('DEMO-HE') && await a.has('陈立'), '流水号或处理人不见了');
});
test('五轮01 正在看的单在别处处理掉，画面不会悄悄换成下一单', WEB, async k => {
  await k.as('fin'); const a = await tab(k); await orders(a, '林晓雨'); await orders(k, '林晓雨'); await k.tap('审核通过'); await front(a); ok(await a.has('这张单刚刚在别处处理过') && await a.has('林晓雨'), '没有说明'); eq(await a.p.getByRole('button', { name: '审核通过' }).count() + await a.p.getByRole('button', { name: '驳回' }).count(), 0, '下一单的按钮直接露出来了'); await a.tap('看下一单'); eq(await a.p.getByRole('button', { name: '驳回' }).count(), 1, '看不了下一单');
});

/* ---------- 02 后台资金权限 ---------- */
const MONEY = [['AdmWithdraw', ['审核通过', '驳回']], ['AdmPayout', ['已经转好，确认打款', '没转成功', '上传付款回单']], ['AdmTopup', ['核对入账', '驳回']], ['AdmAdjust', ['确认调账', '提交调账', '提交']], ['AdmAccounts', ['录入余额', '停用', '添加账户', '添加']], ['AdmFunds', ['确认对账一致', '下载对账单']], ['AdmTrade', ['补入账', '原路退回', '退回']], ['AdmFreeze', ['同意', '驳回']], ['AdmRisk', ['修改条件', '修改处理', '停用']], ['AdmLimits', ['保存修改']]];
const PG = f => 'admin/' + f + '.html?clean=1' + (f === 'AdmTrade' ? '&id=CZ20261226141503318' : ''); // 交易详情要带单号
const acts = (k, L) => js(k, L => [...document.querySelectorAll('main button, .adm-body button, .adm-head button, body button')].filter(b => b.offsetParent && !b.closest('[role=dialog]') && L.some(t => b.textContent.trim().startsWith(t))).length, L);
test('五轮02 直接打开每个资金页：客服、运营、系统管理员只能看，没有任何操作按钮', WEB, async k => {
  for (const who of ['cs', 'ops', 'sup']) { await k.as(who); for (const [f, L] of MONEY) { await k.open(PG(f)); eq(await acts(k, L), 0, who + ' 在 ' + f + ' 还有操作按钮'); ok(await k.has('这一页只能看'), f + ' 没有说明'); if (/Topup|Adjust|Accounts|Limits/.test(f)) eq(await js(k, () => [...document.querySelectorAll('input, select')].filter(e => e.offsetParent && !e.disabled && !e.closest('[role=dialog], .k-demo') && !/用户或原因|账户名称|方向|状态|用途/.test(e.getAttribute('aria-label') || '')).length), 0, f + ' 的表单还能填'); } }
});
test('五轮02 财务能处理充值、提现、调账和账户；冻结、风控、额度只有财务主管', WEB, async k => {
  for (const [who, no] of [['fin', []], ['acc', ['AdmFreeze', 'AdmRisk', 'AdmLimits']]]) { await k.as(who); for (const [f, L] of MONEY) { await k.open(PG(f)); const n = await acts(k, L); no.includes(f) ? eq(n, 0, who + ' 不该能动 ' + f) : ok(n > 0, who + ' 在 ' + f + ' 没有操作按钮'); eq(await k.has('这一页只能看'), no.includes(f), f + ' 的说明'); } }
});
test('五轮02 资金权限和「角色权限」页的表一致', WEB, async k => {
  await k.open('admin/AdmRoles.html?clean=1'); await k.css('.adm-fold button'); const R = { sup: '系统管理员', cs: '客服', ops: '运营', fin: '财务主管', acc: '财务' }, T = { trade: '查看交易流水', topup: '确认充值到账', payout: '提现审核、打款', adjust: '调账、改收付款账户', freeze: '冻结、解冻零钱', rule: '修改风控规则', limit: '修改红包、转账额度和频率', recon: '确认资金对账', bonus: '补发签到奖励', apply: '申请处理签到奖励', sign: '修改签到规则', entry: '改零钱和充值开关、充值上限' };
  eq(await js(k, ([R, T]) => { const bad = []; for (const r in R) for (const p in T) { const b = document.querySelector(`[aria-label="${R[r]}：${T[p]}"]`); Adm.set(r); if (!b) bad.push('表里没有 ' + R[r] + T[p]); else if ((b.checked ?? b.getAttribute('aria-checked') === 'true') !== Adm.can(p)) bad.push(R[r] + T[p]); } return bad.join(); }, [R, T]), '', '不一致');
});
for (const [name, deaf] of [['收到通知', null], ['没收到通知', DEAF]])
  test('五轮02 提现确认前被降权：不生效，也不提示成功（' + name + '）', WEB, async k => {
    await k.as('fin'); const a = await tab(k, null, deaf), b = await tab(k, null, deaf); await orders(a); await a.tap('驳回'); await b.open('admin/AdmPayout.html'); await pick(b, '何建军'); await bill(b, 'DEMO-C'); const was = await now(a); await k.as('cs');
    await front(a); if (deaf) await a.tap('确认驳回'); ok((await dlg(a)).includes('没有这项权限'), '驳回没有拦住'); ok(!(await a.has('已通知用户')), '提示了成功'); eq(await now(a), was, '数据'); await front(b); if (deaf && await b.p.locator(DLG).getByRole('button', { name: '确认打款', exact: true }).count()) await b.tap('确认打款'); /* 提示到时间会重画，重画后弹窗已经是「没有这项权限」 */ ok((await dlg(b)).includes('没有这项权限'), '打款没有拦住'); eq(await js(b, () => Payout.find('TX20261228084711903').st), 'p', '何建军的单'); ok(!(await b.has('已完成，并通知用户')), '提示了成功');
  });
test('五轮02 登录过期后，开着的确认同样不生效', WEB, async k => {
  await k.as('fin'); await orders(k); await k.tap('驳回'); const was = await now(k); await js(k, () => Page.mem.set('gate', 'out')); await k.tap('确认驳回'); eq(await now(k), was, '数据'); ok(!(await k.has('已通知用户')), '提示了成功');
});
test('五轮02 充值、调账、冻结、账户、补入账：确认时没有权限就不生效', WEB, async k => {
  const L = [['AdmTopup', async a => { const i = a.p.locator('main input:not([type=checkbox])'); await i.first().fill('B-DEMO-1'); await i.nth(1).fill('500'); await a.p.locator('main input[type=checkbox]').first().check(); await a.tap('核对入账'); }, /^确认存入/, '已存入'], ['AdmFreeze', a => a.tap('同意', { first: 1 }), /^同意/, '已通知用户'], ['AdmAccounts', a => a.tap('停用', { first: 1 }), '停用', '已停用'], ['AdmTrade', a => a.css('button:has-text("补入账")'), '补入账', '已存入'], ['AdmRisk', a => a.tap('停用', { first: 1 }), '停用', '已更新']];
  for (const [f, go, yes, said] of L) {
    await k.as('fin'); const a = await tab(k, null, DEAF); await a.open(PG(f).replace('clean=1&', '').replace('?clean=1', '')); await go(a); const n = a.p.locator(DLG).last(); if (await n.locator('input').count()) await n.locator('input').first().fill('已核对'); const was = await js(a, () => JSON.stringify([localStorage.length, Object.keys(localStorage).map(x => localStorage[x].replace(/"adm":"\w+"/, ''))])); await k.as('cs'); await a.p.bringToFront(); await n.getByRole('button', { name: yes }).last().click(); await a.wait(80);
    ok((await dlg(a)).includes('没有这项权限'), f + ' 没有拦住：' + await dlg(a)); eq(await a.p.getByText(said, { exact: false }).locator('visible=true').count() > 0 && !/没有/.test(await dlg(a)), false, f + ' 提示了成功'); eq(await js(a, () => JSON.stringify([localStorage.length, Object.keys(localStorage).map(x => localStorage[x].replace(/"adm":"\w+"/, ''))])), was, f + ' 的数据'); await a.p.close();
  }
});
test('五轮02 充值确认：两边都开着，同一笔只存一次；App 余额跟着变', WEB, async k => {
  await k.as('acc'); const go = async (a, no) => { const i = a.p.locator('main input:not([type=checkbox])'); await i.first().fill(no); await i.nth(1).fill('500'); await a.p.locator('main input[type=checkbox]').first().check(); await a.tap('核对入账'); }, yes = a => a.p.locator(DLG).last().getByRole('button', { name: /^确认存入/ }).click().then(() => a.wait(80)), bal = () => js(k, () => Acct.bal());
  const a = await tab(k, null, DEAF), b = await tab(k); for (const t of [a, b, k]) await t.open('admin/AdmTopup.html'); await go(a, 'B-1'); await b.p.locator('main input:not([type=checkbox])').first().fill('B-9'); await go(k, 'B-2'); await yes(k); eq(await bal(), 178650, '存入后'); await a.p.bringToFront(); await yes(a); ok((await dlg(a)).includes('已经在别处处理过'), '又存了一次'); eq(await bal(), 178650, '第二次之后');
  await front(b); ok(await b.has('刚才那笔已经在别处处理过'), '没有说明'); eq(await b.p.locator('main input:not([type=checkbox])').first().inputValue(), '', '上一笔的流水号带给了下一位'); const u = await tab(k, APP); await u.open('app/Wallet.html?clean=1'); ok(await u.has('1,786.50'), 'App 余额没变');
});
test('五轮02 充值驳回的是打开弹窗时那一笔', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); await a.open('admin/AdmTopup.html'); await a.tap('驳回', { has: 1 }); ok((await k.on(a.p).text()).includes('宁远，500.00 元'), '没写是哪一笔'); await js(k, () => Page.sample.of(Page.store).set('adm-topup', { done: { 1: { st: 'ok' } }, used: [] })); await a.p.locator('button[data-on-click=fin], [role=dialog] button').filter({ hasText: '驳回' }).last().click(); await a.wait(80); eq(await js(a, () => { Page.store.load(); return Object.keys(Page.sample.of(Page.store).get('adm-topup').done).join(); }), '1', '驳回了别的一笔');
});
test('五轮02 冻结申请、补入账和退回：两边都开着，只有第一次算数', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); for (const t of [a, k]) { await t.open('admin/AdmFreeze.html'); await t.tap('同意', { first: 1 }); } await k.p.locator(DLG).last().getByRole('button', { name: /^同意/ }).click(); await k.wait(60); await a.p.bringToFront(); await a.p.locator(DLG).last().getByRole('button', { name: /^同意/ }).click(); await a.wait(60); ok((await dlg(a)).includes('刚刚在别处改过'), '冻结又处理了一次');
  for (const t of [a, k]) await t.open('admin/AdmTrade.html?id=CZ20261226141503318'); await a.css('button:has-text("退回")'); await k.css('button:has-text("补入账")'); const d = k.p.locator(DLG).last(); await d.locator('input,textarea').first().fill('已核对'); await d.getByRole('button', { name: '补入账' }).click(); await k.wait(60); await a.p.bringToFront(); await a.tap('已经转好'); ok((await dlg(a)).includes('这笔已经处理过'), '补过账又退回了一次');
});

/* ---------- 03 隐藏成员 ---------- */
const HIDE = role => { Chats.set('hike', { hideM: 1 }); Chats.setRole('hike', role); }, ORD = ['大刘', '小田'], MGR = ['老周', '孟晓'];
const names = (k, sel = '.k-cell') => k.p.locator(DLG).last().locator(sel).allInnerTexts().then(l => l.join('、'));
for (const [who, size, chat] of [['网页版', WEB, 'web/WebChat.html'], ['App', APP, 'app/Group.html']])
  test('五轮03 ' + who + '：隐藏成员后，通话选人、已读未读只列看得到的人；管理员照常', size, async k => {
    const openCall = v => who === 'App' ? js(k, v => Page.now.call(v), v).then(() => k.wait(80)) : k.tap(v ? '视频通话' : '语音通话'), read = async n => { await js(k, n => Page.now.open('readers', { n }), n); await k.wait(60); };
    const all = await (async () => { await k.open(chat + '?clean=1&c=hike'); await js(k, HIDE, 'admin'); await k.p.reload(); await k.wait(100); await openCall(false); const t = await names(k); return t; })(); const hid = await js(k, () => Chats.members('hike').filter(m => !m.role && m.u !== 'me').map(m => m.n)), see = await js(k, () => Chats.members('hike').filter(m => m.role && m.u !== 'me').map(m => m.n)); ok(hid.length > 1 && see.length, '示例成员不够'); for (const n of hid) ok(all.includes(n), '管理员看不到 ' + n);
    await js(k, HIDE, 'member');
    for (const v of [false, true]) { await k.p.reload(); await k.wait(100); await openCall(v); const t = await dlg(k); for (const n of hid) ok(!t.includes(n), '选人露出 ' + n); ok(see.some(n => t.includes(n)) && t.includes('隐藏了成员'), '管理员也没列：' + t); }
    for (const n of [0, 2, 5]) { await k.p.reload(); await k.wait(100); await read(n); const sum = await js(k, () => Chats.get('hike').g - 1); for (const s of ['已读 ' + n, '未读 ' + (sum - n)]) { await k.tap(s); const t = await dlg(k); ok(t.includes(s), '人数不见了'); for (const m of hid) ok(!t.includes(m), s + ' 露出 ' + m); ok(!/大家都看过了/.test(t) || sum === n, '说成大家都看过了'); } }
    await js(k, HIDE, 'admin'); await k.p.reload(); await k.wait(100); await read(1); await k.tap('未读', { has: 1 }); const t = await dlg(k); ok(hid.some(n => t.includes(n)), '管理员看不到未读名单');
  });
test('五轮03 弹窗开着时身份变了：名单马上收起来，已经勾上的人也不会被呼叫', WEB, async k => {
  await k.open('web/WebChat.html?c=hike'); await js(k, HIDE, 'admin'); await k.p.reload(); await k.wait(100); const b = await tab(k); await b.open('web/WebChat.html?c=hike'); await js(k, () => Page.now.open('readers', { n: 1 })); await k.tap('未读', { has: 1 }); await b.tap('语音通话'); const hid = await js(b, () => Chats.members('hike').filter(m => !m.role && m.u !== 'me').map(m => m.n)); await b.p.locator(DLG).last().locator(`.k-cell:has-text("${hid[0]}")`).click(); await b.wait(60);
  const c = await tab(k); await c.open('web/WebChat.html?c=hike'); await js(c, () => Chats.setRole('hike', 'member')); for (const t of [k, b]) { await front(t); const s = await dlg(t); for (const n of hid) ok(!s.includes(n), '还能看到 ' + n); } eq(await js(b, () => Page.mem.get('callWith', []).length), 0, '记下了要呼叫的人');
  ok(await b.p.locator(DLG).last().getByRole('button').last().isDisabled(), '没有选人却还能呼叫');
});
test('五轮03 旧画面里勾好了人，点呼叫时再过滤一次；通话中邀请和九宫格也一样', WEB, async k => {
  await k.open('web/WebChat.html?c=hike'); await js(k, HIDE, 'admin'); const a = await tab(k, null, DEAF); await a.open('web/WebChat.html?c=hike'); await a.tap('语音通话'); const hid = await js(a, () => Chats.members('hike').filter(m => !m.role && m.u !== 'me').map(m => m.n)); await a.p.locator(DLG).last().locator(`.k-cell:has-text("${hid[0]}")`).click(); await a.wait(60); await js(k, () => Chats.setRole('hike', 'member')); await a.p.bringToFront(); await a.p.locator(DLG).last().getByRole('button').last().click(); await a.wait(150); ok(/WebChat/.test(a.p.url()), '还是呼叫了看不到的人');
  for (const [f, s] of [['web/WebVoice.html', WEB], ['web/WebCall.html', WEB], ['app/VoiceCall.html', APP], ['app/Call.html', APP]]) { const p = await tab(k, s); await p.open(f + '?clean=1&c=hike'); await js(p, n => { Page.mem.set('callWith', n); }, hid); await p.p.reload(); await p.wait(120); for (const n of hid) ok(!(await p.has(n)), f + ' 画面露出 ' + n); await js(p, () => Page.now.open('invite')); await p.wait(60); for (const n of hid) ok(!(await dlg(p)).includes(n), f + ' 邀请露出 ' + n); await p.p.close(); }
});
test('五轮03 全局搜索、邀请进群、红包选人也按同一规则', APP, async k => {
  const hid = await (async () => { await k.open('app/Members.html?c=hike&clean=1'); await js(k, HIDE, 'member'); return js(k, () => Chats.members('hike').filter(m => !m.role && m.u !== 'me')); })(); for (const m of hid) { await k.open('app/Search.html?clean=1&q=' + encodeURIComponent(m.n)); ok(!(await k.has('包含：' + m.n)), '搜索露出 ' + m.n); } await js(k, () => Chats.setRole('hike', 'admin')); await k.open('app/Search.html?clean=1&q=' + encodeURIComponent(hid[0].n)); ok(await k.has('包含：' + hid[0].n), '管理员搜不到'); await js(k, () => Chats.setRole('hike', 'member'));
  await k.open('app/NewGroup.html?clean=1&to=hike'); const f = hid.filter(m => m.p); for (const m of f) ok(!(await k.p.locator(`.k-cell:has-text("${m.n}")`).first().innerText()).includes('已在群里'), '邀请页说出 ' + m.n + ' 在群里'); await k.open('app/SendPacket.html?clean=1&c=hike'); for (const m of hid) ok(!(await k.has(m.n)), '红包选人露出 ' + m.n);
});

/* ---------- 04 甲、乙的钱包分开 ---------- */
const brand = (k, v) => js(k, v => Page.sample.set(v), v), money = k => js(k, () => { const S = Acct.S; S.load(); return [JSON.stringify(S.get('wd', null)), Acct.bal(), S.get('orders', []).length, Acct.bills().length, PayPin.now().pin, !!S.get('pending', null), JSON.stringify(S.get('payacc', null))].join('|'); }), brief = k => js(k, () => { const S = Acct.S; S.load(); return [S.get('orders', []).length, Acct.bal(), !!S.get('pending', null)].join(); });
test('五轮04 甲提现、付款、锁定，乙都不变；换回来还在，刷新也在', APP, async k => {
  await k.open('index.html'); await k.open('app/Withdraw.html?clean=1'); const a0 = await money(k); await brand(k, 'b'); const b0 = await money(k); await brand(k, ''); await js(k, () => Payout.set({ st: 'done' })); await again(k); const id = await js(k, () => Payout.req().id); await k.open('web/WebWallet.html?clean=1'); await js(k, () => { const tx = Pay.save({ id: 'SAMPLE77', k: 'mom', kind: 'tr', fen: 100, at: '今天 10:32' }); Pay.finish(tx, 'ok'); for (let i = 0; i < 4; i++) PayPin.wrong(); Payout.setAcc('card', { st: 'wait' }); Pay.save({ id: 'SAMPLE78', k: 'mom', kind: 'tr', fen: 200, at: '今天 10:32' }); }); const a1 = await money(k); ok(a1 !== a0 && a1.includes('locked') && a1.includes('true') && a1.includes('wait'), '甲没有变：' + a1);
  await brand(k, 'b'); eq(await money(k), b0, '乙'); for (const p of ['Wallet', 'Balance', 'Bills', 'WithdrawDone', 'PaySettings', 'PayoutAccounts']) { await k.open('app/' + p + '.html?clean=1'); ok(!(await k.has(id)) && !(await k.has('SAMPLE77')) && !(await k.has('已锁定')), p + ' 露出甲的数据'); } eq(await money(k), b0, '乙刷新后');
  await k.open('app/Withdraw.html?clean=1'); await js(k, () => Payout.set({ st: 'rej', why: '乙的原因' })); await brand(k, ''); eq(await money(k), a1, '换回甲'); await k.p.reload(); await k.wait(100); eq(await money(k), a1, '甲刷新后'); eq(await js(k, () => Payout.req().id), id, '甲的单号'); eq(await js(k, () => Payout.req().why || ''), '', '带来了乙的原因');
});
test('五轮04 总览页换品牌再看提现进度，看到的是乙自己的单（复审脚本的路径）', APP, async k => {
  await k.open('app/Withdraw.html'); await demo(k, '没有在处理的'); await again(k); const a = await js(k, () => Payout.req().id); await k.open('index.html'); await k.tap('示例品牌：甲'); await k.open('app/WithdrawDone.html'); ok(!(await k.has(a)), '乙看到甲的单号'); await k.open('index.html'); await k.tap('示例品牌：乙'); await k.open('app/WithdrawDone.html'); ok(await k.has(a), '甲的单不见了');
});
test('五轮04 同一品牌里 App、网页版、后台联动，另一个品牌不动', WEB, async k => {
  await k.as('fin'); await brand(k, 'b'); await payAll(k, 'DEMO-B'); const id = await js(k, () => Payout.req().id); await k.open('web/WebWallet.html?clean=1'); await k.tap('提现', { in: '.ww-bal' }); const u = await tab(k, APP); await u.open('app/WithdrawDone.html?clean=1'); ok(await u.has(id) && await u.has('已转出'), 'App 没有联动'); await brand(k, ''); ok(await js(k, id => Payout.req().id !== id && Payout.req().st === 'a', id), '甲的单也变了'); await k.open('admin/AdmWithdraw.html?clean=1'); await pick(k); ok(!(await k.has(id)), '甲的后台看到乙的单');
});
test('五轮04 换品牌时，开着的提现确认、付款框都关掉，不会用到另一个品牌', WEB, async k => {
  await k.as('fin'); await orders(k); await k.tap('驳回'); await brand(k, 'b'); await k.wait(80); eq(await k.p.locator(DLG).count(), 0, '驳回弹窗还开着'); eq(await js(k, () => Payout.req().st), 'a', '乙的单'); await brand(k, ''); eq(await js(k, () => Payout.req().st), 'a', '甲的单');
  const a = await tab(k, null, DEAF); await orders(a); await a.tap('驳回'); await brand(k, 'b'); await a.p.bringToFront(); await a.p.getByRole('button', { name: '确认驳回' }).click(); await a.wait(300); eq(await js(a, () => { Page.store.load(); return [Page.sample.run('', () => Payout.req().st), Page.sample.run('b', () => Payout.req().st)].join(); }), 'a,a', '没收到通知的旧弹窗改了单');
  await brand(k, ''); await k.open('web/WebChat.html?clean=1&c=mom'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '31'); await k.tap('下一步'); await brand(k, 'b'); await k.wait(80); eq(await k.p.locator(DLG).count(), 0, '付款框还开着');
});
test('五轮04 付款等结果时换了品牌，结果记到付款的那个，不动另一个的画面', WEB, async k => {
  await k.open('web/WebChat.html?clean=1&c=mom'); const b0 = (await brand(k, 'b'), await money(k)); await brand(k, ''); await k.wait(60); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '31'); await k.tap('下一步'); await k.tap('确认，去付款'); await k.p.locator('.k-pin input').first().fill('123456'); await k.wait(60); await k.tap('付款', { wait: 100 }); await brand(k, 'b'); await k.wait(1000);
  eq(await money(k), b0, '乙'); eq(await k.p.locator(DLG).count(), 0, '乙的画面弹出甲的结果'); eq(await k.p.locator('.m-money:has-text("31.00")').count(), 0, '乙的聊天多了一条'); await brand(k, ''); eq(await brief(k), '1,125550,false', '甲'); await k.wait(80); ok(await k.has('31.00'), '甲的聊天没有这条');
});
test('五轮04 App 付款、大字版转账等结果时换品牌也一样', APP, async k => {
  await k.open('app/Transfer.html?clean=1&c=mom&a=43'); await k.css('.k-btn:has-text("转账"), button:has-text("转账")'); await k.tap('确认，去付款'); await k.p.locator('.k-pin input').first().fill('123456'); await k.wait(150); await brand(k, 'b'); await k.wait(1000); eq(await brief(k), '0,128650,false', '乙'); await brand(k, ''); eq(await brief(k), '1,124350,false', '甲');
});
test('五轮04 换品牌：每个钱包和后台资金页都重新开始，不报错', WEB, async k => {
  await k.as('fin'); for (const f of ['web/WebWallet', 'web/WebBills', 'web/WebContacts', 'web/WebCall', 'app/Wallet', 'app/Balance', 'app/Bills', 'app/BillDetail', 'app/PaySettings', 'app/SetPin', 'app/Withdraw', 'app/PayoutAccounts', 'app/ElderTransfer', 'app/CheckIn', 'app/ReceiveTransfer', ...MONEY.map(m => 'admin/' + m[0])]) { await k.open(f + '.html?clean=1'); const n = (await k.text()).length; await brand(k, 'b'); await k.wait(40); ok((await k.text()).length > n * .5, f + ' 换品牌后空了'); await brand(k, ''); await k.wait(30); }
});
