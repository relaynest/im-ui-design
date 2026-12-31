// 第六轮：额度并发保存、按日期对账、签到奖励入账和补发、三项权限单独列
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...a) => { await k.tap('演示'); for (const t of a) await k.tap(t); await k.tap('收起'); };
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', dlg = k => k.p.locator(DLG).last().innerText(), js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(90); };
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const yes = async (k, t) => { await k.p.locator(DLG).last().getByRole('button', { name: t, exact: true }).click(); await k.wait(80); };
const brand = (k, v) => js(k, v => Page.sample.set(v), v);

/* ---------- 01 额度 ---------- */
const LIM = 'admin/AdmLimits.html?clean=1&open=all', RP = '红包 单个红包最多', TR = '转账 单笔转账最多', AGAIN = '核对过了，保存';
const lim = k => js(k, () => { Acct.S.load(); const s = Acct.S.get('limits', {}); return { rp: Acct.lim().max.rp / 100, tr: Acct.lim().max.tr / 100, n: (s.log || []).filter(l => l[0].startsWith('12-28')).map(l => l[2]), ver: s.ver || 0 }; });
const save = async k => { await k.tap('保存', { has: 1, first: 1 }); }, put = async (k, o) => { for (const n in o) await k.fill(n, String(o[n])); await save(k); };
for (const [name, deaf] of TWO)
  test('六轮01 两个标签页改不同的项：先停下核对，两次修改都在（' + name + '）', WEB, async k => {
    await k.as('fin'); const b = await tab(k, null, deaf); await b.open(LIM); await b.fill(RP, '150'); await k.open(LIM); await put(k, { [TR]: 300 }); await yes(k, '保存'); eq((await lim(k)).tr, 300, '第一次保存');
    await front(b); await save(b); let t = await dlg(b); ok(t.includes('刚刚保存过额度') && t.includes('50000 → 300') && t.includes('200 → 150'), '没有提示重新核对：' + t); eq(await b.p.getByRole('button', { name: '保存', exact: true }).count(), 0, '没核对就能保存'); let L = await lim(b); eq([L.rp, L.tr].join(), '200,300', '还没确认就写进去了');
    await yes(b, '再看看'); eq(await b.p.getByLabel(RP).inputValue(), '150', '草稿丢了'); eq(await b.p.getByLabel(TR).inputValue(), '300', '别人的修改没显示'); await save(b); await yes(b, AGAIN); L = await lim(b); eq([L.rp, L.tr, L.ver].join(), '150,300,2', '合并后的额度'); eq(L.n.length, 2, '修改记录'); ok(L.n.some(x => x.includes('50000 → 300')) && L.n.some(x => x.includes('200 → 150')) && !/转账/.test(L.n[0]), '记录不对：' + L.n);
    await b.p.reload(); await b.wait(100); const tx = await b.text(); ok(tx.includes('单笔转账最多：50000 → 300') && tx.includes('单个红包最多：200 → 150'), '页面上少了记录');
    await b.open('admin/AdmLogs.html?clean=1&q=' + encodeURIComponent('修改红包和转账额度')); ok(await b.has('共 2 条') && await b.has('50000 → 300') && await b.has('200 → 150'), '操作日志查不到两次修改');
  });
for (const [name, deaf] of TWO)
  test('六轮01 确认框已经打开，别处先保存了：这一下不写入（' + name + '）', WEB, async k => {
    await k.as('fin'); const b = await tab(k, null, deaf); await b.open(LIM); await put(b, { [RP]: 150 }); await k.open(LIM); await put(k, { [TR]: 300 }); await yes(k, '保存'); await front(b); if (deaf) await yes(b, '保存'); eq((await lim(b)).rp, 200, '没有停下'); ok((await dlg(b)).includes('刚刚保存过额度'), '没有提示'); await yes(b, AGAIN); const L = await lim(b); eq([L.rp, L.tr, L.n.length].join(), '150,300,2', '结果');
  });
test('六轮01 同一项两边都改：写明冲突，确认后以后保存的为准，两次都有记录', WEB, async k => {
  await k.as('fin'); const b = await tab(k, null, DEAF); await b.open(LIM); await b.fill(RP, '150'); await k.open(LIM); await put(k, { [RP]: 180 }); await yes(k, '保存'); await front(b); await save(b); const t = await dlg(b); ok(t.includes('200 → 180') && t.includes('180 → 150') && t.includes('两边都改了'), '没有写明冲突：' + t); await yes(b, AGAIN); const L = await lim(b); eq(L.rp, 150, '结果'); eq(L.n.length, 2, '记录'); ok(L.n[0].includes('180 → 150') && L.n[1].includes('200 → 180'), '前后值不对：' + L.n);
});
test('六轮01 两边改成一样的数字：不重复保存；放弃修改后显示最新', WEB, async k => {
  await k.as('fin'); const b = await tab(k); await b.open(LIM); await put(b, { [RP]: 150 }); const c = await tab(k); await c.open(LIM); await c.fill(RP, '120'); await k.open(LIM); await put(k, { [RP]: 150 }); await yes(k, '保存'); await front(b); ok((await dlg(b)).includes('没有要保存的修改'), '还让再存一次'); await yes(b, '知道了'); eq((await lim(b)).n.length, 1, '多了记录'); await front(c); ok(await c.has('有人保存过额度'), '页面没有提示'); await c.tap('放弃我的修改'); eq(await c.p.getByLabel(RP).inputValue(), '150', '没有显示最新');
});
test('六轮01 单看都对、合在一起不对：保存前拦住', WEB, async k => {
  await k.as('fin'); const b = await tab(k, null, DEAF); await b.open(LIM); await put(b, { [TR]: 100000 }); await k.open(LIM); await put(k, { '转账 每人每天总额': 60000 }); await yes(k, '保存'); await front(b); await yes(b, '保存'); ok((await dlg(b)).includes('单笔上限不能超过每天总额'), '没有按合并后的值检查'); eq(await b.p.getByRole('button', { name: AGAIN }).count(), 0, '还能保存'); await yes(b, '回去修改'); eq((await lim(b)).tr, 50000, '写进去了'); await put(b, { [TR]: 55000 }); await yes(b, AGAIN); eq((await lim(b)).tr, 55000, '改好以后存不了');
  await k.open(LIM); await put(k, { [RP]: 9000 }); const c = await tab(k, null, DEAF); await c.open(LIM); await put(c, { '红包 一次发的合计最多': 500 }); await yes(c, '保存'); await front(k); ok((await dlg(k)).includes('单个红包上限不能超过一次发的合计'), '红包的关系没检查');
});
test('六轮01 演示「别人刚改过」和真的两个标签页走同一套', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmLimits.html?open=all'); await demo(k, '别人刚改过'); await put(k, { [RP]: 150 }); await yes(k, '保存'); const t = await dlg(k); ok(t.includes('刚刚保存过额度') && t.includes('50 → 60 笔'), '没有提示：' + t); eq((await lim(k)).rp, 200, '写进去了'); await yes(k, AGAIN); const L = await lim(k); eq(L.rp, 150, '结果'); eq(L.n.length, 2, '记录'); eq(await js(k, () => Acct.lim().dayN.tr), 60, '别人改的被盖掉');
});
test('六轮01 还没生效时别处又保存：旧值、新值、记录都对得上', WEB, async k => {
  await k.as('fin'); const b = await tab(k, null, DEAF); await b.open(LIM); await b.fill(RP, '150'); await k.open('admin/AdmLimits.html?open=all'); await demo(k, '保存了，还没生效'); await put(k, { [TR]: 300 }); await yes(k, '保存'); eq((await lim(k)).tr, 50000, '提前生效'); ok(await k.has('设置值 300，现在生效的还是 50000'), '没有分开显示'); await front(b); await save(b); await yes(b, AGAIN); const L = await lim(b); eq([L.rp, L.tr].join(), '150,300', '合并后'); eq(await js(b, () => Acct.S.get('limits').log.filter(l => l[3] !== '已生效').length), 0, '还有记录写着等待生效'); await k.p.reload(); await k.wait(100); ok(!(await k.has('有设置还没生效')), '页面还说没生效');
});
test('六轮01 确认前没了权限、登录过期：不保存；财务和系统管理员不能改', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); await a.open(LIM); await put(a, { [RP]: 150 }); await k.as('acc'); await front(a); await yes(a, '保存'); ok((await dlg(a)).includes('没有这项权限'), '没拦住'); let L = await lim(a); eq([L.rp, L.n.length].join(), '200,0', '写进去了'); for (const who of ['acc', 'sup', 'ops', 'cs']) { await k.as(who); await k.open(LIM); ok(await k.p.getByLabel(RP).isDisabled(), who + ' 还能填'); }
  await k.as('fin'); await k.open(LIM); await put(k, { [RP]: 150 }); await js(k, () => Page.mem.set('gate', 'out')); await yes(k, '保存'); L = await lim(k); eq(L.rp, 200, '登录过期还能存');
});
test('六轮01 甲、乙的额度分开；换品牌后草稿不带过去', WEB, async k => {
  await k.as('fin'); await k.open(LIM); await k.fill(RP, '150'); const b = await tab(k, null, DEAF); await b.open(LIM); await put(b, { [RP]: 120 }); await k.p.bringToFront(); await brand(k, 'b'); await k.wait(150); eq(await k.p.getByLabel(RP).inputValue(), '200', '草稿带到乙了'); await b.p.bringToFront(); await yes(b, '保存'); await b.wait(200); eq((await lim(k)).rp, 200, '甲的确认写到乙了'); await k.p.bringToFront(); await put(k, { [RP]: 90 }); await yes(k, '保存'); eq((await lim(k)).rp, 90, '乙'); await brand(k, ''); await k.wait(150); eq((await lim(k)).rp, 200, '甲被改了'); eq((await lim(k)).n.length, 0, '甲多了记录');
});
test('六轮01 后台改完，网页版和 App 付款页都按最新的额度拦', WEB, async k => {
  await k.as('fin'); const b = await tab(k); await b.open(LIM); await b.fill(RP, '60'); await k.open(LIM); await put(k, { [TR]: 300 }); await yes(k, '保存'); await front(b); await save(b); await yes(b, AGAIN);
  const w = await tab(k); const pay = async (kind, n) => { await w.open('web/WebChat.html?clean=1&c=mom'); await w.tap(kind, { in: '.w-tools' }); await w.fill('金额（元）', String(n)); await w.tap('下一步'); return w.text(); }; ok((await pay('转账', 301)).includes('单笔转账最多 300 元'), '网页版转账'); ok((await pay('发红包', 61)).includes('单个红包最多 60 元'), '网页版红包');
  const p = await tab(k, APP); await p.open('app/Transfer.html?clean=1'); eq(await js(p, () => [Acct.lim().max.rp, Acct.lim().max.tr, Acct.check('tr', 30100).s, Acct.check('rp', 6100).s].join('|')), '6000|30000|单笔转账最多 300 元|单个红包最多 60 元，请改小一点', 'App 读到的额度');
});

/* ---------- 02 对账 ---------- */
const FUND = 'admin/AdmFunds.html?clean=1', day = async (k, d) => { await k.p.getByLabel('对账日期').fill(d); await k.wait(60); }, D25 = '2026-12-25', rec = (k, d) => js(k, d => JSON.stringify(Recon.rec(d)), d);
test('六轮02 选了哪天，汇总、差额、单子、按钮、确认框、下载都是哪天', WEB, async k => {
  await k.as('acc'); await k.open(FUND); ok(await k.has('3,018,240.50') && await k.has('CZ20261226141503318') && await k.has('确认 12-27 对账'), '默认不是 12-27'); await day(k, D25); await k.p.getByRole('button', { name: /^这一天是怎么算出来的/ }).click(); let t = await k.text(); for (const x of ['395,940.00', '226,730.00', '600.00', '有差异', '2026-12-25 需要人工核对的单子', 'TX20261225094122075', '确认 12-25 对账']) ok(t.includes(x), '12-25 缺少 ' + x); for (const x of ['CZ20261226141503318', '386,420.00', '昨日']) ok(!t.includes(x), '12-25 还有 ' + x);
  await k.tap('确认 12-25 对账'); t = await dlg(k); ok(t.includes('2026-12-25') && t.includes('600.00') && t.includes('示例品牌甲') && !t.includes('12-27'), '确认框：' + t); await yes(k, '取消'); await k.tap('下载对账单'); ok((await dlg(k)).includes('2026-12-25'), '下载框'); const [f] = await Promise.all([k.p.waitForEvent('download'), yes(k, '下载')]); eq(f.suggestedFilename(), 'recon-A-2026-12-25.csv', '文件名'); const s = require('fs').readFileSync(await f.path(), 'utf8'); ok(s.includes('示例品牌甲') && s.includes('充值,395940.00') && s.includes('相差,600.00') && s.includes('TX20261225094122075') && !s.includes('386420'), '文件内容：' + s);
});
test('六轮02 每天的数都接得上：结余、银行、差额、图上的数', WEB, async k => {
  await k.open(FUND); await k.p.getByRole('button', { name: /^近 14 天充值和提现/ }).click(); await k.wait(40); eq(await js(k, () => { const bad = [], l = Recon.days.slice().reverse().map(Recon.day); l.forEach((x, i) => { if (x.open + x.top - x.out + x.adj !== x.end) bad.push(x.d + ' 应有结余'); if (i && l[i - 1].end !== x.open) bad.push(x.d + ' 前一天结余'); if (x.a + x.b !== x.bank || x.bank - x.end - x.lost !== x.gap) bad.push(x.d + ' 差额'); const m = document.querySelector(`[title^="${x.d.slice(5)}　"]`); if (!m || m.title !== `${x.d.slice(5)}　充值 ${K.yuan(x.top)} 元，提现 ${K.yuan(x.out)} 元`) bad.push(x.d + ' 和图不一样'); if (x.a < 0 || x.b < 0) bad.push(x.d + ' 负数'); }); return l.length + bad.join(); }), '14', '对不上');
});
test('六轮02 确认只做一次，刷新还在；日志能按日期、操作人和单日查到', WEB, async k => {
  await k.as('acc'); await k.open(FUND); await day(k, D25); await k.tap('确认 12-25 对账'); await yes(k, '确认'); ok((await dlg(k)).includes('请写清楚原因'), '有差额却不用说明'); await k.p.locator(DLG).last().locator('input').fill('TX20261225094122075 银行退回，待退用户'); await yes(k, '确认'); ok(await k.has('已确认 2026-12-25 的对账'), '没有提示');
  for (let i = 0; i < 2; i++) { const t = await k.text(); ok(t.includes('已确认，有差异') && t.includes('许静 12-28 10:32 确认') && t.includes('银行退回，待退用户'), '没有保留：' + i); eq(await k.p.getByRole('button', { name: '确认 12-25 对账' }).count(), 0, '还能再确认'); await k.open('admin/AdmFunds.html?clean=1&d=' + D25); } await day(k, '2026-12-27'); ok(await k.has('确认 12-27 对账'), '别的日期也被确认了');
  await k.open('admin/AdmFunds.html?clean=1&d=' + D25); await k.tap('看操作日志', { wait: 200 }); ok(await k.has('确认对账') && await k.has('相差 600.00 元') && await k.has('共 1 条'), '链接过来查不到'); await k.open('admin/AdmLogs.html?clean=1'); await k.p.getByLabel('哪天做的').fill('2026-12-28'); await k.p.getByLabel('操作人').selectOption('许静'); await k.wait(60); ok(await k.has('确认对账') && await k.has('2026-12-25'), '按日期和操作人查不到'); await k.p.getByLabel('操作人').selectOption('陈立'); await k.wait(60); ok(!(await k.has('确认对账')), '算到别人头上'); await k.p.getByLabel('哪天做的').fill('2026-12-25'); await k.p.getByLabel('操作人').selectOption('许静'); await k.wait(60); ok(await k.has('2026-12-24'), '以前的确认查不到');
});
for (const [name, deaf] of TWO)
  test('六轮02 两个标签页一起确认，只有一次成功（' + name + '）', WEB, async k => {
    await k.as('fin'); const a = await tab(k, null, deaf); for (const t of [a, k]) { await t.open(FUND); await t.tap('确认 12-27 对账'); } await yes(k, '确认'); const was = await rec(k, '2026-12-27'); await front(a); await yes(a, '确认'); ok((await dlg(a)).includes('已经由陈立'), '没有说明已经确认：' + await dlg(a)); eq(await rec(k, '2026-12-27'), was, '记录被改了'); eq(await js(k, () => Adm.logs().filter(l => l.c[2] === '确认对账').length), 1, '日志');
  });
test('六轮02 历史日期、当天、没有的日期', WEB, async k => {
  await k.as('fin'); await k.open(FUND); await day(k, '2026-12-20'); let t = await k.text(); ok(t.includes('已确认') && t.includes('许静 12-21') && t.includes('这一天没有要核对的单子'), '历史日期'); eq(await k.p.getByRole('button', { name: /^确认 12/ }).count(), 0, '历史还能确认'); for (const [d, x] of [['2026-12-28', '这一天还不能对账'], ['2026-11-02', '没有这一天的记录']]) { await day(k, d); t = await k.text(); ok(t.includes(x) && !t.includes('下载对账单') && !t.includes('应有结余') && !/确认 1\d-\d\d 对账/.test(t), d + ' 没处理好'); } await k.tap('看 2026-12-27'); ok(await k.has('确认 12-27 对账'), '回不来');
  await k.tap('看全部 14 天'); await k.p.locator('tr:has-text("2026-12-26")').getByRole('button', { name: '看这一天' }).click(); await k.wait(60); eq(await k.p.getByLabel('对账日期').inputValue(), '2026-12-26', '没换到那天'); await k.p.locator('tr:has-text("TX20261225094122075") a').click(); await k.wait(200); ok(/AdmTrades/.test(k.p.url()) && await k.has('安然') && await k.has('共 1 条'), '查不到历史单据');
});
test('六轮02 甲、乙的确认和日志分开；重新打开也对', WEB, async k => {
  await k.as('acc'); await k.open(FUND); await k.tap('确认 12-27 对账'); await yes(k, '确认'); await brand(k, 'b'); await k.wait(150); ok(await k.has('确认 12-27 对账'), '乙也被确认了'); await k.tap('确认 12-27 对账'); ok((await dlg(k)).includes('示例品牌乙'), '没写乙'); await yes(k, '取消'); eq(await js(k, () => Adm.logs().length), 0, '乙的日志'); await k.open(FUND); ok(await k.has('确认 12-27 对账'), '乙重新打开后'); await brand(k, ''); await k.wait(150); ok(!(await k.has('确认 12-27 对账')) && await k.has('已确认'), '甲重新打开后');
});
test('六轮02 对账只给财务和财务主管；确认前没了权限就不记', WEB, async k => {
  for (const who of ['cs', 'ops', 'sup']) { await k.as(who); await k.open(FUND); eq(await k.p.getByRole('button', { name: /^确认 12|下载对账单/ }).count(), 0, who + ' 还能操作'); } await k.as('acc'); const a = await tab(k, null, DEAF); await a.open(FUND); await a.tap('确认 12-27 对账'); await k.as('sup'); await front(a); await yes(a, '确认'); ok((await dlg(a)).includes('没有这项权限'), '没拦住'); eq(await rec(a, '2026-12-27'), 'null', '记下了'); eq(await js(a, () => Adm.logs().length), 0, '写了日志');
});

/* ---------- 03 签到 ---------- */
const CK = 'app/CheckIn.html?clean=1', AD = 'admin/AdmCheckin.html?clean=1&t=1', ID = 'QD20261228110001', SU = 'QD20261228110033', bal = k => js(k, () => { Acct.S.load(); return Acct.bal(); }), bills = (k, id) => js(k, id => Acct.bills().filter(b => b.id === id).map(b => [b.fen, b.st].join()).join('|'), id), st = (k, id) => js(k, id => { const r = Sign.get(id); return r ? [r.st, r.fen].join() : ''; }, id), row = (k, id) => k.p.locator('tr:has-text("' + id + '")');
const act = async (k, id, t) => { await row(k, id).getByRole('button', { name: t, exact: true }).click(); await k.wait(60); }, sign = async (k, out) => { await k.open('app/CheckIn.html'); if (out) await demo(k, out); await k.tap('签到', { in: '.k-card' }); };
test('六轮03 签到成功：余额、账单、签到记录、后台是同一笔；刷新和别的标签页都不能再签', APP, async k => {
  await k.open(CK); const b = await tab(k, APP, DEAF); await b.open(CK); await k.tap('签到', { in: '.k-card' }); ok(await k.has('0.10 元存入零钱'), '没有提示'); eq(await bal(k), 128660, '余额'); eq(await bills(k, ID), '10,已存入', '账单'); await b.p.bringToFront(); await b.tap('签到', { in: '.k-card' }); ok(await b.has('今天已经签过了') && await b.has('今天已签到'), '另一页又签了一次'); eq(await bal(b), 128660, '重复入账'); await k.p.reload(); await k.wait(100); ok(await k.p.getByRole('button', { name: '今天已签到' }).isDisabled(), '刷新后又能签');
  await k.tap('看这笔账单', { wait: 200 }); ok(await k.has(ID) && await k.has('+0.10') && await k.has('签到奖励'), '账单详情'); await k.open('app/Wallet.html?clean=1'); ok(await k.has('1,286.60') && await k.has('连续签到第 5 天'), '钱包'); await k.open('app/Discover.html?clean=1'); ok(await k.has('今天已签到'), '发现'); const w = await tab(k); await w.open('web/WebBills.html?clean=1&q=' + ID); ok(await w.has('连续签到第 5 天') && await w.has('+0.10'), '网页版账单'); await w.open(AD); ok((await row(w, ID).innerText()).includes('已到账'), '后台');
});
test('六轮03 以前签到的奖励也都有对应账单', APP, async k => { await k.open('app/CheckIn.html?clean=1&t=log'); eq(await js(k, () => Sign.mine().filter(r => r.st === 'ok' && (Acct.bill(r.id) || {}).fen !== r.fen).length), 0, '有记录没账单'); await k.css('.k-cell:has-text("2026-12-26")', 200); ok(await k.has('+0.20') && await k.has('2026-12-26 签到'), '点不到那笔账单'); });
test('六轮03 奖励没发出：App 说清楚；财务补发后只入账一次，两端一致', WEB, async k => {
  const p = await tab(k, APP); await sign(p, '签上了，奖励没发出'); ok(await p.has('奖励 0.10 元没有发出'), 'App 没说明'); eq([await bal(p), await bills(p, ID)].join(), '128650,', '没到账却动了钱'); await k.as('acc'); const a = await tab(k, null, DEAF); for (const t of [a, k]) { await t.open(AD); await act(t, ID, '重新发放'); } ok((await dlg(k)).includes(ID) && (await dlg(k)).includes('宁远') && (await dlg(k)).includes('2026-12-28'), '确认框没写清楚'); await yes(k, '发放'); eq([await bal(k), await bills(k, ID), await st(k, ID)].join(), '128660,10,已存入,ok,10', '补发后');
  await front(a); await yes(a, '发放'); ok((await dlg(a)).includes('已经处理过，现在是「已到账」'), '第二次没拦住'); eq(await bal(a), 128660, '又入账一次'); eq(await js(k, () => Adm.logs().filter(l => l.c[2] === '补发签到奖励').length), 1, '日志'); await k.p.reload(); await k.wait(100); await k.tap('记录'); eq(await row(k, ID).getByRole('button').count(), 0, '到账后还能发'); await p.p.bringToFront(); await p.p.reload(); await p.wait(100); ok(await p.has('今天已签到') && !(await p.has('没有发出')), 'App 没更新');
});
test('六轮03 待确认的先查账：到账就补记一次，没到账才能补发', WEB, async k => {
  const p = await tab(k, APP); await sign(p, '奖励还没到账'); ok(await p.has('还在处理'), 'App 没说明'); eq(await bal(p), 128650, '余额'); await k.as('fin'); const a = await tab(k, null, DEAF); await a.open(AD); await act(a, ID, '查账'); await k.open('admin/AdmCheckin.html?t=0'); await k.tap('记录'); eq(await row(k, ID).getByRole('button', { name: '重新发放' }).count(), 0, '没查账就能补发'); await demo(k, '还没有结果'); await act(k, ID, '查账'); await yes(k, '查账'); eq(await st(k, ID), 'wait,10', '状态'); await demo(k, '查到已到账'); await act(k, ID, '查账'); await yes(k, '查账'); eq([await bal(k), await bills(k, ID)].join(), '128660,10,已存入', '补记'); await front(a); await yes(a, '查账'); ok((await dlg(a)).includes('已经处理过'), '又查记了一次'); eq(await bal(a), 128660, '重复');
  await brand(k, 'b'); await k.wait(150); const q = await tab(k, APP); await sign(q, '奖励还没到账'); await front(k); await k.open('admin/AdmCheckin.html?t=0'); await k.tap('记录'); const B = 'QD20261228210001'; await demo(k, '确认没有到账', '没有返回结果'); await act(k, B, '查账'); await yes(k, '查账'); eq(await st(k, B), 'fail,10', '没到账'); await act(k, B, '重新发放'); await yes(k, '发放'); eq([await st(k, B), await bal(k)].join(), 'wait,10,128650', '没返回结果时'); ok(await row(k, B).getByRole('button', { name: '查账' }).count(), '没有回到查账');
});
test('六轮03 规则改了以后补发，仍按原来的人和金额；之后签到按新规则', WEB, async k => {
  const p = await tab(k, APP); await sign(p, '签上了，奖励没发出'); await k.as('sup'); await k.open('admin/AdmCheckin.html?t=0&clean=1'); await k.fill('每天奖励', '0.23'); await k.tap('保存修改'); await yes(k, '保存'); await k.as('fin'); await k.open(AD); await k.wait(40); ok((await row(k, SU).innerText()).includes('0.10'), '原金额变了'); for (const id of [ID, SU]) { await act(k, id, '重新发放'); ok((await dlg(k)).includes('0.10 元'), '按新规则发了'); await yes(k, '发放'); eq(await st(k, id), 'ok,10', id); } eq(await bal(k), 128660, '苏念的钱进了宁远的账'); await k.p.reload(); await k.wait(100); ok((await row(k, SU).innerText()).includes('已到账'), '刷新后又变回失败'); await p.p.bringToFront(); await p.p.reload(); await p.wait(100); ok(await p.has('明天签到可得 0.23 元'), 'App 没用新规则');
});
test('六轮03 甲、乙的签到、到账和流水各是各的', APP, async k => {
  await sign(k); eq(await bal(k), 128660, '甲'); await brand(k, 'b'); await k.wait(150); eq(await bal(k), 128650, '乙的余额'); eq(await st(k, 'QD20261228210001'), '', '乙也签了'); ok(await k.p.locator('.k-card').getByRole('button', { name: '签到', exact: true }).count(), '乙不能签'); await k.tap('签到', { in: '.k-card' }); eq([await bal(k), await bills(k, 'QD20261228210001'), await bills(k, ID)].join(), '128660,10,已存入,', '乙'); await brand(k, ''); await k.wait(150); eq([await bal(k), await bills(k, ID)].join(), '128660,10,已存入', '甲');
});
test('六轮03 规则只有系统管理员能改，补发只有财务能做，运营提申请，客服只能看', WEB, async k => {
  const T = { cs: [0, ''], ops: [0, '申请处理'], sup: [1, ''], fin: [0, '重新发放'], acc: [0, '重新发放'] }; for (const who in T) { await k.as(who); await k.open('admin/AdmCheckin.html?t=0&clean=1'); eq(await k.p.getByLabel('每天奖励').isEnabled(), !!T[who][0], who + ' 改规则'); eq(await k.p.getByRole('button', { name: '保存修改' }).count(), T[who][0], who + ' 保存'); await k.tap('记录'); eq((await row(k, SU).getByRole('button').allInnerTexts()).join(), T[who][1], who + ' 的操作'); }
  await k.as('ops'); await k.open(AD); await act(k, SU, '申请处理'); await k.p.locator(DLG).last().locator('input').fill('用户来问过'); await yes(k, '提交申请'); ok((await row(k, SU).innerText()).includes('已申请'), '没有记下'); eq(await st(k, SU), 'fail,10', '申请就发钱了'); await k.as('acc'); await k.open(AD); await act(k, SU, '看申请'); ok((await dlg(k)).includes('阿明的申请') && (await dlg(k)).includes('用户来问过'), '财务看不到');
  await k.as('cs'); await k.open('admin/AdmFeatures.html?clean=1'); ok(await k.p.getByRole('switch', { name: '签到', exact: true }).isDisabled(), '从功能开关绕过去了');
});
test('六轮03 提交前换了身份或登录过期：不发奖励、不改规则', WEB, async k => {
  await k.as('fin'); const a = await tab(k, null, DEAF); await a.open(AD); await act(a, SU, '重新发放'); await k.as('ops'); await front(a); await yes(a, '发放'); ok((await dlg(a)).includes('没有这项权限'), '没拦住'); eq(await st(a, SU), 'fail,10', '发出去了'); await k.as('sup'); const b = await tab(k, null, DEAF); await b.open('admin/AdmCheckin.html?t=0&clean=1'); await b.fill('每天奖励', '0.23'); await b.tap('保存修改'); await k.as('fin'); await front(b); await yes(b, '保存'); ok((await dlg(b)).includes('没有这项权限'), '规则没拦住'); eq(await js(b, () => Sign.rule().base), 10, '规则改了'); eq(await js(b, () => Adm.logs().length), 0, '写了日志');
});
test('六轮03 两个标签页改规则：先提示核对，各改各的都在', WEB, async k => {
  await k.as('sup'); const a = await tab(k, null, DEAF); await a.open('admin/AdmCheckin.html?t=0&clean=1'); await a.fill('每天奖励', '0.23'); await k.open('admin/AdmCheckin.html?t=0&clean=1'); await k.p.getByLabel('连续奖励').first().fill('0.50'); await k.tap('保存修改'); await yes(k, '保存'); await front(a); await a.tap('保存修改'); await yes(a, '保存'); ok((await dlg(a)).includes('刚刚在别处改过') && (await dlg(a)).includes('0.50'), '没提示：' + await dlg(a)); eq(await js(a, () => Sign.rule().base), 10, '写进去了'); await a.p.keyboard.press('Escape'); await a.wait(80); eq(await a.p.getByLabel('每天奖励').inputValue(), '0.23', '草稿丢了'); await a.tap('保存修改'); await yes(a, '保存'); eq(await js(a, () => { const r = Sign.rule(); return [r.base, r.bonus[0][1]].join(); }), '23,50', '合并后');
});
test('六轮03 签到页的几种结果和演示面板', APP, async k => {
  await sign(k, '没签上'); eq([await bal(k), await st(k, ID)].join(), '128650,', '没签上却有记录'); await demo(k, '成功', '已签'); eq(await bal(k), 128660, '演示已签'); await demo(k, '没签'); eq([await bal(k), await bills(k, ID)].join(), '128650,', '恢复后还有账'); await k.tap('签到', { in: '.k-card' }); eq(await bal(k), 128660, '再签');
});

/* ---------- 操作日志 ---------- */
test('六轮 说了会记入操作日志的操作，日志里都查得到', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmTrades.html?clean=1'); await k.tap('导出', { has: 1, first: 1 }); await yes(k, '导出'); await k.open('admin/AdmAccounts.html?clean=1'); await k.tap('录入余额', { first: 1 }); await k.p.locator(DLG).last().locator('input').fill('100.5'); await yes(k, '保存'); await k.as('cs'); await k.open('admin/AdmUsers.html?clean=1'); await k.tap('禁言', { first: 1 }); await yes(k, '禁言'); await k.open('admin/AdmBans.html?clean=1'); await k.tap('解封', { first: 1 }); await k.p.locator(DLG).last().locator('input').fill('申诉通过'); await yes(k, '解封'); await k.open('admin/AdmUser.html?id=gaoshou_z&clean=1'); await k.tap('封号'); await yes(k, '封号'); await k.open('admin/AdmReports.html?clean=1'); await k.tap('警告'); await k.open('admin/AdmLogs.html?clean=1'); await k.p.getByLabel('哪天做的').fill('2026-12-28'); await k.wait(60); const t = await k.text(); for (const x of ['处理举报', '封号', '解封', '禁言', '录入银行余额', '导出表格']) ok(t.includes(x), '查不到 ' + x);
});
