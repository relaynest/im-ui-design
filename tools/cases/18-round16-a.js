// 第十六轮第一批：银行核对只对那一次打款有效、充值排队换了人要停、换流水号或账户后旧回单不能跟过去
const { test, eq, ok, WEB } = require('../test.js');
const { tab, DLG, js, front, DEAF, TWO, press, has } = require('../topup-kit.js');
const W = 'admin/AdmWithdraw.html', NY = '宁远', HE = '何建军', CHK = '已核对银行流水，上次那笔没有转出';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), slot = (k, t) => k.p.getByLabel(t, { exact: true }).first(), still = k => k.p.waitForTimeout(80), tick = k => k.p.locator(DLG + ' .k-agree input');
const pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).click(); await k.wait(30); }, part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(30); };
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off()), set = (k, o) => js(k, o => Page.now.setState(o), o).then(() => k.wait(30));
const read = k => js(k, () => { Page.store.load(); const r = Payout.req(), w = Payout.holds()[r.id]; return { id: r.id, st: r.st, slip: r.slip, by: r.by, bal: Acct.bal(), bill: Acct.bills().filter(b => b.id === r.id).map(b => b.st).join(), hold: w && w.o.slip, ok: w && w.ok, n: Adm.payouts(), done: Adm.logs().filter(l => l.c[4].endsWith('结果：成功')).length }; });
const same = (v, was, m) => eq(JSON.stringify([v.st, v.bal, v.bill, v.n, v.done]), JSON.stringify([was.st, was.bal, was.bill, was.n, was.done]), m);
const toPay = async (k, n = NY) => { await k.open(W); await part(k, '待打款'); await pick(k, n); };
/* 宁远 500 元走到待打款 */
const begin = async k => { await k.as('fin'); await k.open(W); await pick(k, NY); await press(k, '通过，转去打款'); await toPay(k); };
/* 用这个流水号打款，没收到结果，再按单号查：系统里没有记上 */
const lost = async (k, no, check = 1) => { await slot(k, '付款流水号').fill(no); if (await btn(k, '上传付款回单').count()) await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); if (await tick(k).count()) await tick(k).check(); await set(k, { net: 'lost' }); await press(k, '确认打款'); await k.wait(60); if (check) await press(k, '按单号查结果'); };
/* 停在最后一下之前，核对已经勾上。x：退回，或换一个流水号打款 */
const ready = async (k, x) => { if (x === '退回') await press(k, '没转成功'); else { await slot(k, '付款流水号').fill('SIM-003'); await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); } await has(k, 'SIM-001', '没写上一次的流水号'); await tick(k).check(); await k.wait(30); return btn(k, x === '退回' ? '退回零钱' : '确认打款'); };

/* ---------- F1 银行核对 ---------- */
for (const x of ['退回', '换号打款']) for (const [how, init] of TWO) test('十六轮F1 核对过 001、停在' + x + '，别的窗口又用 002 试过一次：旧勾选作废，办不了，提示看现在的记录（' + how + '）', WEB, async k => {
  await begin(k); const a = await tab(k, null, init); await lost(k, 'SIM-001'); await toPay(a); const B = await ready(a, x); await front(k); await toPay(k); await lost(k, 'SIM-002'); const was = await read(k); await front(a); if (await B.count()) { await B.click(); await a.wait(100); } for (const s of ['打款记录变了', 'SIM-002', '没有改动']) await has(a, s, '说明'); eq(await tick(a).count(), 0, '还能用旧勾选'); let v = await read(a); same(v, was, '动了'); eq([v.st, v.hold].join(), 'p,SIM-002', '待核的那一笔');
  await press(a, '重新核对'); eq(await slot(a, '付款流水号').inputValue(), 'SIM-002', '没带到现在的记录'); await press(a, '没转成功'); eq(await tick(a).isChecked(), false, '新弹窗里还勾着'); await press(a, '退回零钱'); await has(a, '请先核对银行流水，再勾选', '没重新核对就能退'); await tick(a).check(); await press(a, '退回零钱'); await a.wait(80); v = await read(a); eq([v.st, v.bal - was.bal, v.hold || ''].join(), 'back,50000,', '重新核对以后');
});
test('十六轮F1 同一个流水号又试了一次，也算新的一次：上一次的勾选不能用', WEB, async k => {
  await begin(k); const a = await tab(k, null, DEAF); await lost(k, 'SIM-001'); await toPay(a); const B = await ready(a, '退回'); await front(k); await lost(k, 'SIM-001'); const was = await read(k); await front(a); await B.click(); await a.wait(100); await has(a, '打款记录变了', '说明'); same(await read(a), was, '动了');
});
test('十六轮F1 确认已经点了、还在排队时又变成新的一次：轮到以后不办', WEB, async k => {
  await begin(k); const a = await tab(k, null, DEAF); await lost(k, 'SIM-001'); await toPay(a); const B = await ready(a, '退回'), was = await read(k); await hold(k); await front(a); await B.click(); await still(a); await js(k, id => { const S = Page.sample.of(Page.store, 1), h = Payout.holds(); S.set('wdwait', { [id]: { ...h[id], n: 'x2', o: { slip: 'SIM-002', from: '打款账户 B' } } }); }, was.id); await let_(k); await a.wait(150); await has(a, '打款记录变了', '说明'); const v = await read(a); same(v, was, '动了'); eq(v.hold, 'SIM-002', '待核');
});
test('十六轮F1 记录没变：正常退回只退一次；别的单子变了、刷新、换品牌回来都要能接着办，勾选要重新勾', WEB, async k => {
  await begin(k); await lost(k, 'SIM-001'); const was = await read(k), a = await tab(k, null, DEAF); await toPay(a); let B = await ready(a, '退回'); await front(k); await toPay(k, HE); await slot(k, '付款流水号').fill('SIM-HE'); await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(80);
  await front(a); await a.p.reload(); await a.wait(80); await toPay(a); await press(a, '没转成功'); eq(await tick(a).isChecked(), false, '刷新后还勾着'); await press(a, '取消'); await js(a, () => Page.sample.set('b')); await a.wait(120); await js(a, () => Page.sample.set('')); await a.wait(120); await toPay(a); B = await ready(a, '退回'); await js(k, () => Payout.act(Payout.all().find(r => r.n === 'Ahmad Faiz').id, 'p', 'back', { why: '户名不符' })); await B.click(); await a.wait(100); let v = await read(a); eq([v.st, v.bal - was.bal, v.bill].join(), 'back,50000,已退回零钱', '退回'); await a.p.reload(); await a.wait(80); eq((await read(a)).bal, v.bal, '又退了一次');
});
test('十六轮F1 绕过弹窗：没有核对、拿别的动作、别的流水或别人的核对来用，都不行', WEB, async k => {
  await begin(k); await lost(k, 'SIM-001'); const was = await read(k), r = await js(k, async id => { const o3 = { slip: 'SIM-003', from: '打款账户 B' }, o4 = { slip: 'SIM-004', from: '打款账户 B' }, go = (to, o, sure) => Payout.act(id, 'p', to, { ...o, sure }).then(r => (r.ok ? 1 : 0)), l = []; l.push(await go('back', {}, true), await go('back', {}, Payout.sureOf(id, 'done', o3)), await go('done', o4, Payout.sureOf(id, 'done', o3))); const mine = Payout.sureOf(id, 'back'); Adm.set('acc'); l.push(await go('back', {}, mine)); Adm.set('fin'); l.push(await go('back', {}, mine)); return l.join(); }, was.id); eq(r, '0,0,0,0,1', '哪些办成了'); const v = await read(k); eq([v.st, v.bal - was.bal].join(), 'back,50000', '最后');
});

/* ---------- F2 充值排队换人 ---------- */
const T = 'admin/AdmTopup.html', ME = 'CZ20261228103512044', state = k => js(k, () => { Page.store.load(); return JSON.stringify([Todo.rows().map(r => r.id), Acct.bal(), Acct.bills().length, Page.sample.of(Page.store).get('adm-topup', 0), Adm.logs().length]); });
const fill = async (k, no = 'SIM-IN-1') => { await k.open(T); const i = k.p.locator('main input:not([type=checkbox])'); await i.nth(0).fill(no); await i.nth(1).fill('500'); await k.p.locator('main input[type=checkbox]').first().check(); await k.p.locator('main').getByRole('button', { name: IN[0], exact: true }).click(); await k.wait(40); return k.p.locator(DLG).getByRole('button', { name: IN[1] }); }, IN = ['存入零钱', '存入零钱'];
const deny = async k => { await k.open(T); await k.p.locator('main').getByRole('button', { name: '驳回', exact: true }).click(); await k.wait(40); return btn(k, '确认驳回'); };
for (const [x, go] of [['存入', fill], ['驳回', deny]]) for (const to of ['acc', 'cs']) for (const [how, init] of TWO) test('十六轮F2 充值' + x + '排队时换成' + (to === 'acc' ? '另一名财务' : '客服') + '：停下，单子、余额、账单、待办、流水号、日志都不变（' + how + '）', WEB, async k => {
  await k.as('fin'); await k.open(T); const a = await tab(k, null, init), B = await go(a), was = await state(k); await hold(k); await front(a); await B.click(); await still(a); await js(k, v => Adm.set(v), to); await let_(k); await a.wait(150); await has(a, to === 'acc' ? '换了' : '没有这项权限', '说明'); eq(await state(a), was, '动了'); ok(!(await a.has('已存入')) && !(await a.has('已处理')), '说了办成');
  if (to === 'acc') { await (await go(a)).click(); await a.wait(100); const l = await js(a, id => Adm.logs().filter(l => l.c[3] === id).map(l => l.c[1] + l.c[2]).join(), ME); eq(l, '许静' + (x === '存入' ? '充值存入零钱' : '驳回充值'), '重新确认后的日志'); ok((await state(a)) !== was, '重新确认后没办成'); }
});
test('十六轮F2 确认框开着、还没点时换了人：不能接着确认（没收到通知）', WEB, async k => {
  await k.as('fin'); await k.open(T); const a = await tab(k, null, DEAF); for (const go of [fill, deny]) { await js(k, () => Adm.set('fin')); const B = await go(a), was = await state(k); await js(k, () => Adm.set('acc')); await front(a); await B.click(); await a.wait(100); await has(a, '换了', '说明'); eq(await state(a), was, '动了'); }
});
test('十六轮F2 换过去又换回原来的人：办成一次，记在本人名下；同一笔在另一个窗口不能再办', WEB, async k => {
  await k.as('fin'); const a = await tab(k), b = await tab(k, null, DEAF), D = await deny(b), B = await fill(a); await hold(k); await front(a); await B.click(); await still(a); await js(k, () => { Adm.set('acc'); Adm.set('fin'); }); await let_(k); await a.wait(150); const was = await state(a); await front(b); await D.click(); await b.wait(100); await has(b, '已经在别处处理过', '另一个窗口'); eq(await state(b), was, '又办了一次'); eq(await js(a, id => Adm.logs().filter(l => l.c[3] === id).map(l => l.c[1] + l.c[2]).join(), ME), '陈立充值存入零钱', '日志');
});
test('十六轮F2 其他资金页共用的确认框也一样：换了人就停', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); await a.open('admin/AdmAccounts.html'); await a.tap('停用', { first: 1 }); const was = await js(k, () => Adm.logs().length); await js(k, () => Adm.set('acc')); await front(a); await btn(a, '停用').click(); await a.wait(100); await has(a, '换了', '说明'); eq(await js(k, () => Adm.logs().length), was, '日志');
});

/* ---------- F3 回单 ---------- */
const one = async (k, no = 'SIM-101') => { await begin(k); await slot(k, '付款流水号').fill(no); await press(k, '上传付款回单'); eq(await btn(k, '付款回单已上传').count(), 1, '没传上'); };
for (const [x, go] of [['流水号', k => slot(k, '付款流水号').fill('SIM-202')], ['打款账户', k => slot(k, '从哪个账户打款').selectOption('收款账户 A')]]) test('十六轮F3 传完回单再换' + x + '：旧回单不算，要重新上传；改回原值，原来那张还在', WEB, async k => {
  await one(k); await go(k); await k.wait(40); eq(await btn(k, '付款回单已上传').count(), 0, '跟过去了'); ok(await k.has('原来的回单留在流水号 SIM-101（打款账户 B）那一笔'), '没说原来那张在哪'); await press(k, '已经转好，确认打款'); ok(await k.has('请上传现在这一笔的付款回单'), '没拦'); eq(await k.p.locator(DLG).count(), 0, '开了确认框'); await slot(k, '付款流水号').fill(' sim-101'); await slot(k, '从哪个账户打款').selectOption('打款账户 B'); await k.wait(40); eq(await btn(k, '付款回单已上传').count(), 1, '改回来没有了'); await go(k); await k.wait(40); await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); await has(k, '是同一笔', '确认框'); await press(k, '确认打款'); await k.wait(80); const v = await read(k); eq([v.st, v.slip].join(), 'done,' + (x === '流水号' ? 'SIM-202' : 'sim-101'), '重新上传以后');
});
test('十六轮F3 传到一半换了流水号、换了单子：晚到的回单记在原来那一笔，不挂到新的', WEB, async k => {
  await begin(k); await slot(k, '付款流水号').fill('SIM-101'); await set(k, { up: 'slow' }); await press(k, '上传付款回单'); ok(await btn(k, '正在上传…').isDisabled(), '传的时候还能点'); await press(k, '已经转好，确认打款'); ok(await k.has('回单还在上传'), '没传完就能确认'); await slot(k, '付款流水号').fill('SIM-202'); await k.wait(40); eq(await btn(k, '上传付款回单').count(), 1, '新的一笔'); await pick(k, HE); await k.p.waitForTimeout(2200); eq(await btn(k, '付款回单已上传').count(), 0, '挂到了别的单'); await pick(k, NY); eq(await btn(k, '付款回单已上传').count(), 0, '挂到了新流水号'); await slot(k, '付款流水号').fill('SIM-101'); await k.wait(40); eq(await btn(k, '付款回单已上传').count(), 1, '原来那一笔没记上');
});
test('十六轮F3 没填流水号不能传；上传失败说明白，可以再传；刷新后要重新传；切到别的单再回来还在', WEB, async k => {
  await begin(k); await press(k, '上传付款回单'); ok(await k.has('先填付款流水号'), '没填也能传'); await slot(k, '付款流水号').fill('SIM-101'); await set(k, { up: 'fail' }); await press(k, '上传付款回单'); await k.wait(500); ok(await k.has('回单没有传上去，请再传一次'), '失败没说'); await press(k, '上传付款回单'); eq(await btn(k, '付款回单已上传').count(), 1, '再传一次'); await pick(k, HE); eq(await btn(k, '付款回单已上传').count(), 0, '串单'); await pick(k, NY); eq(await btn(k, '付款回单已上传').count(), 1, '回来没了'); await toPay(k); await slot(k, '付款流水号').fill('SIM-101'); await k.wait(40); eq(await btn(k, '付款回单已上传').count(), 0, '刷新后还说已上传');
});
test('十六轮F3 执行时再核对一次：回单不是这一条打款记录的就不办', WEB, async k => {
  await one(k); const was = await read(k), r = await js(k, async id => { const o = { slip: 'SIM-202', from: '打款账户 B' }; const a = await Payout.act(id, 'p', 'done', { ...o, pic: Payout.rec({ slip: 'SIM-101', from: '打款账户 B' }) }), b = await Payout.act(id, 'p', 'done', { ...o, from: '收款账户 A', pic: Payout.rec(o) }); return [a.no, b.no].map(x => (x || '').includes('不是同一笔')).join(); }, was.id); eq(r, 'true,true', '没拦'); same(await read(k), was, '动了'); ok(!JSON.stringify(await js(k, () => Payout.req())).includes('pic'), '标记写进了单子');
});
