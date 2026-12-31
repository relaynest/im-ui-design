// 第十二轮：几个窗口同一刻处理充值、差额不能存入、零钱总开关和充值开关合在一起、开关按身份控制
const { test, eq, ok, APP, WEB } = require('../test.js');
const { undo, tab, DLG, js, front, DEAF, TWO, ST, CAP, field, put, press, save, cap, orders, E, TOP, has, start, sent, same, one, list, bal, choose, box, fill, pass, yes, reject, sw } = require('../topup-kit.js');
const SAY = { done: '已经在别处处理过', off: '用户刚刚撤回', no: '流水号刚刚已经用过' }, okBtn = a => a.p.locator(DLG).last().getByRole('button', { name: /^确认存入/ });
/* 几个窗口在同一刻点。先各自就位，再约好同一个时间 */
const burst = async (...l) => { const at = Date.now() + 260; const r = await Promise.all(l.map(b => b.evaluate((el, t) => new Promise(done => setTimeout(() => { const on = el.isConnected; if (on) el.click(); done(on); }, Math.max(0, t - Date.now()))), at))); ok(r.every(Boolean), '有的按钮没点到'); };
/* 对账：余额增加的正好是存入的几单，每单一条成功账单、一条日志、一个流水号；没存入的一样都没有 */
const books = async (k, ids, was, want, m = '') => {
  const a = await tab(k); await a.open(TOP); const r = await js(a, ids => { const L = Adm.logs(), B = Acct.bills(), U = Page.sample.of(Page.store).get('adm-topup', { used: ['B771204418820'] }).used; return { bal: Acct.bal(), l: ids.map(id => { const o = TopUp.get(id); return { st: o.st, real: o.real, fen: o.fen, no: o.no, used: U.filter(x => x === o.no).length, n: L.filter(r => r.c[3] === id && r.c[2] === '充值存入零钱').length, b: B.filter(b => b.id === id && b.st === '成功').map(b => b.fen).join() }; }), used: U.length }; }, ids); await a.p.close();
  eq(r.l.map(o => o.st).join(), want, m + '状态'); const good = r.l.filter(o => o.st === 'ok'); eq(r.bal, was + good.reduce((s, o) => s + o.fen, 0), m + '余额'); eq(r.used, 1 + good.length, m + '占用的流水号');
  r.l.forEach((o, i) => { const y = o.st === 'ok'; eq([o.n, o.b, y ? o.used : 0, y ? o.real : ''].join('|'), y ? [1, o.fen, 1, o.fen].join('|') : '0||0|', m + '第 ' + (i + 1) + ' 单的日志、账单、流水号、存入金额'); }); return r;
};
const two = async (k, a1, a2) => { await k.as('fin'); const p = await tab(k, APP), w = await tab(k), x = await sent(p, E.App, a1), y = a2 && await sent(w, E.网页版, a2); return { p, w, x, y, was: await bal(p) }; };
const desk = async (k, init) => { const a = await tab(k, null, init); await a.open(TOP); return a; };

/* ---------- 01 同一刻处理 ---------- */
for (const [how, init] of TWO) for (const n of [1, 2]) {
  test('十二轮01 两个窗口同一刻存入同一笔：只成一次，另一边说明已处理，不占流水号（' + how + '，第 ' + n + ' 遍）', WEB, async k => {
    const { x, was } = await two(k, '300'), T = [await desk(k, init), await desk(k, init)]; for (const [i, t] of T.entries()) { await choose(t, x); await pass(t, 'SIM-' + i, '300'); }
    await burst(...T.map(okBtn)); await Promise.all(T.map(t => t.wait(120))); await books(k, [x], was, 'ok'); const s = await Promise.all(T.map(t => t.text())); eq(s.filter(t => t.includes(SAY.done)).length, 1, '说「已处理」的窗口'); eq(s.filter(t => t.includes('已存入，并通知用户')).length, 1, '说「已存入」的窗口');
  });
  test('十二轮01 两个窗口同一刻存入两笔：两笔都成，合计 388.88，待办从 7 到 5（' + how + '，第 ' + n + ' 遍）', WEB, async k => {
    const { x, y, was } = await two(k, '300', '88.88'), a = await desk(k, init), b = await desk(k, init); eq(await js(a, () => Todo.rows().length), 7, '原来'); await choose(a, x); await pass(a, 'SIM-A', '300'); await choose(b, y); await pass(b, 'SIM-B', '88.88');
    await burst(okBtn(a), okBtn(b)); await a.wait(120); await b.wait(120); const r = await books(k, [x, y], was, 'ok,ok'); eq(r.bal - was, 38888, '合计'); const c = await desk(k); eq(await js(c, () => Todo.rows().length), 5, '待办');
  });
}
for (const [how, init] of TWO) test('十二轮01 两笔不同的单填了同一个流水号，同一刻点：只成一笔，另一笔还在等核对，换流水号能再存（' + how + '）', WEB, async k => {
  const { x, y, was } = await two(k, '300', '88.88'), T = [[await desk(k, init), x, '300'], [await desk(k, init), y, '88.88']]; for (const [t, id, v] of T) { await choose(t, id); await pass(t, 'SIM-A', v); }
  await burst(...T.map(([t]) => okBtn(t))); for (const [t] of T) await t.wait(120); const st = (await orders(k)).map(o => o.st); eq(st.slice().sort().join(), 'ok,wait', '状态'); const i = [x, y].findIndex((id, i) => st[i] === 'wait'), [t, id, v] = T[i]; await has(t, SAY.no, '没成的那边'); await t.tap('知道了'); eq(await box(t, 0).inputValue(), 'SIM-A', '填的内容没了');
  await box(t, 0).fill('SIM-C'); await t.p.locator('main button').filter({ hasText: /^核对入账$/ }).click(); await t.wait(40); await yes(t); await books(k, [x, y], was, 'ok,ok');
});
for (const n of [1, 2]) test('十二轮01 同一刻一边存入一边驳回，结果只有一个，用户看到的和账上一致（第 ' + n + ' 遍）', WEB, async k => {
  const { p, x, was } = await two(k, '300'), a = await desk(k, DEAF), b = await desk(k, DEAF); await choose(a, x); await pass(a, 'SIM-A', '300'); await choose(b, x); await reject(b); await burst(okBtn(a), b.p.locator(DLG).last().getByRole('button', { name: '确认驳回', exact: true })); await a.wait(120); await b.wait(120);
  const st = (await one(k, x)).st; ok(['ok', 'rej'].includes(st), st); await books(k, [x], was, st); eq((await js(a, () => { Page.store.load(); return Adm.logs().length; })), 1, '日志条数'); await has(st === 'ok' ? b : a, SAY.done, '没成的那边'); await front(p); await has(p, st === 'ok' ? '已存入零钱' : '没有通过', '用户');
});
for (const n of [1, 2]) test('十二轮01 同一刻用户撤回、财务存入：要么撤回、要么存入，不会两样都有（第 ' + n + ' 遍）', WEB, async k => {
  const { p, x, was } = await two(k, '300'), a = await desk(k, DEAF); await choose(a, x); await pass(a, 'SIM-A', '300'); await front(p); await undo(p); await burst(okBtn(a), p.p.locator(DLG).getByRole('button', { name: '撤回', exact: true })); await a.wait(150); await p.wait(150);
  const st = (await one(k, x)).st; ok(['ok', 'off'].includes(st), st); await books(k, [x], was, st); await has(st === 'ok' ? p : a, st === 'ok' ? '不能再撤回' : SAY.off, '没成的那边');
});
test('十二轮01 同一刻两个用户窗口各提交一笔，财务又在存入第三笔：三样都在', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k, DEAF); await choose(a, x); await pass(a, 'SIM-A', '300'); const p = await tab(k, APP), w = await tab(k), y = await start(p, E.App, '100'); await E.App.shot(p); const z = await start(w, E.网页版, '200'); await E.网页版.shot(w);
  await burst(okBtn(a), ...[p, w].map(t => t.p.getByText('我已转账，提交', { exact: true }).last())); for (const t of [a, p, w]) await t.wait(200); await books(k, [x, y, z], was, 'ok,wait,wait'); for (const t of [p, w]) await has(t, '等财务核对', '用户窗口');
});
test('十二轮01 同一刻两边开单、改金额：单号不重复，一笔都不丢', WEB, async k => {
  const T = await Promise.all([0, 1, 2].map(() => tab(k, null, DEAF))); for (const [i, t] of T.entries()) { await E.网页版.open(t); await E.网页版.type(t, String(100 + i)); } await burst(...T.map(t => t.p.getByRole('button', { name: '下一步', exact: true }).last())); for (const t of T) await t.wait(200);
  const l = await orders(T[0]); eq(l.map(o => o.fen).sort().join(), '10000,10100,10200', '单子'); eq(new Set(l.map(o => o.id + o.code)).size, 3, '单号重复'); for (const [i, t] of T.entries()) await has(t, (100 + i) + '.00', '窗口看到的金额');
});
test('十二轮01 排队时换了示例品牌：不会存到另一个品牌里', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k, DEAF), b = await tab(k); await b.open('app/About.html'); await choose(a, x); await pass(a, 'SIM-A', '300');
  await js(b, () => { window.free = 0; navigator.locks.request('im-ui-demo', () => new Promise(r => { window.free = r; })); }); await okBtn(a).evaluate(e => e.click()); await a.p.waitForTimeout(80); await js(b, () => { Page.sample.set('b'); window.free(); }); await a.wait(150); await has(a, '示例品牌刚刚换了', '说明');
  eq(await js(a, () => [Adm.logs().length, TopUp.all().length, Acct.bal()].join()), '0,0,128650', '乙'); await js(b, () => Page.sample.set('')); await books(k, [x], was, 'wait');
});
test('十二轮01 排队时身份换了、登录过期：轮到时重新核对，不存入', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k, DEAF), b = await tab(k); await b.open('app/About.html'); for (const [set, back] of [[() => Page.store.set('adm', 'sup'), () => Page.store.set('adm', 'fin')], [null, null]]) {
    await a.open(TOP); await choose(a, x); await pass(a, 'SIM-A', '300'); await js(b, () => { navigator.locks.request('im-ui-demo', () => new Promise(r => { window.free = r; })); }); await okBtn(a).evaluate(e => e.click()); await a.p.waitForTimeout(80); set ? await js(b, set) : await js(a, () => Page.mem.set('gate', 'out')); await js(b, () => window.free()); await a.wait(120); ok(/没有这项权限|登录状态已经变了/.test(await a.text()), '没有说明'); if (back) await js(b, back); else await js(a, () => Page.mem.set('gate', '')); await books(k, [x], was, 'wait');
  }
});
test('十二轮01 别的窗口一直占着：说明没有改动，不提示成功，填的内容还在，之后能重试', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k), b = await tab(k); await b.open('app/About.html'); await choose(a, x); await pass(a, 'SIM-A', '300'); await js(b, () => { navigator.locks.request('im-ui-demo', () => new Promise(r => { window.free = r; })); });
  await okBtn(a).evaluate(e => e.click()); await a.p.waitForTimeout(300); ok(await a.has('处理中…'), '没有显示处理中'); await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(40); ok(await a.has('处理中…'), '按 Esc 关掉了'); await a.p.waitForFunction(() => document.body.innerText.includes('另一个窗口正在处理'), null, { timeout: 7000 }); ok(!(await a.has('已存入，并通知用户')), '提示了成功'); await books(k, [x], was, 'wait');
  await js(b, () => window.free()); await a.tap('知道了'); eq(await box(a, 0).inputValue() + ' ' + await box(a, 1).inputValue(), 'SIM-A 300', '填的内容'); await a.p.locator('main button').filter({ hasText: /^核对入账$/ }).click(); await a.wait(40); await yes(a); await books(k, [x], was, 'ok');
});
test('十二轮01 浏览器存不进去：几项都不变，说没有保存成功；恢复后能重试', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k); await choose(a, x); await pass(a, 'SIM-A', '300'); await js(a, () => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('满了', 'QuotaExceededError'); }; }); await yes(a); await has(a, '没有保存成功', '说明'); eq(await js(a, () => [Acct.bal(), Todo.used('SIM-A'), Adm.logs().length].join()), was + ',false,0', '这个窗口里'); await books(k, [x], was, 'wait');
  await js(a, () => { Storage.prototype.setItem = window.real; }); await a.tap('知道了'); await a.p.locator('main button').filter({ hasText: /^核对入账$/ }).click(); await a.wait(40); await yes(a); await books(k, [x], was, 'ok');
});
test('十二轮01 刚写完就被没排队的旧窗口整份盖掉：能发现，重新核对后补上，不会只剩一半', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k); await choose(a, x); await pass(a, 'SIM-A', '300'); await js(a, () => { const real = Storage.prototype.setItem, old = localStorage.getItem('im-ui-demo'); let n = 0; Storage.prototype.setItem = function (k, v) { real.call(this, k, v); if (this === localStorage && k === 'im-ui-demo' && !n++) setTimeout(() => real.call(localStorage, k, old), 10); }; }); await yes(a); await a.wait(200); await books(k, [x], was, 'ok'); await has(a, '已存入，并通知用户', '提示');
});
test('十二轮01 不支持排队的浏览器：页面说明只用一个窗口；两边同一刻点，不会两边都成，没成的能重试', WEB, async k => {
  const NO = () => { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); }; const { x, y, was } = await two(k, '300', '88.88'), T = [[await desk(k, NO), x, '300'], [await desk(k, NO), y, '88.88']]; for (const [i, [t, id, v]] of T.entries()) { await has(t, '请只在一个窗口里处理充值', '说明'); await choose(t, id); await pass(t, 'SIM-' + i, v); }
  await burst(...T.map(([t]) => okBtn(t))); for (const [t] of T) await t.wait(450); const st = (await orders(k)).map(o => o.st); eq(st.filter(s => s === 'ok').length, 1, '成了几笔 ' + st); await books(k, [x, y], was, st.join()); const [t] = T[st.indexOf('wait')]; await has(t, '另一个窗口正在处理', '没成的那边'); await t.tap('知道了'); await t.p.locator('main button').filter({ hasText: /^核对入账$/ }).click(); await t.wait(40); await yes(t); await t.wait(300); await books(k, [x, y], was, 'ok,ok');
});
test('十二轮01 确认按钮连点两下，只办一次', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k); await choose(a, x); await pass(a, 'SIM-A', '300'); await okBtn(a).evaluate(e => { e.click(); e.click(); }); await a.wait(120); await books(k, [x], was, 'ok'); ok(!(await a.has(SAY.done)), '自己处理的说成别处处理的');
});

/* ---------- 02 差额 ---------- */
test('十二轮02 实收和申请不一样：写出申请、实收、相差多少，不弹确认框，什么都不变；改对后能存入', WEB, async k => {
  const { x, was } = await two(k, '300'), a = await desk(k); await choose(a, x); for (const [v, t] of [['299.50', '少了 0.50 元'], ['299.99', '少了 0.01 元'], ['300.01', '多了 0.01 元'], ['88.88', '少了 211.12 元']]) { await pass(a, 'SIM-D', v); for (const s of ['金额对不上，不能存入', '申请 300.00 元', '实收 ' + v + ' 元', t, '没有存入']) await has(a, s, v); eq(await a.p.locator(DLG).count(), 0, v + ' 弹了确认框'); ok(!(await a.has('按实际到账存入')), '还能按实收存入'); }
  await books(k, [x], was, 'wait'); ok(!(await js(a, () => Todo.used('SIM-D'))), '占了流水号'); eq(await js(a, () => Adm.logs().length), 0, '记了日志'); await pass(a, 'SIM-D', '300.00'); await yes(a); await books(k, [x], was, 'ok');
});
test('十二轮02 金额超出系统能记的范围：输入、开单、提交、存入四处都挡；正好在边上可以', WEB, async k => {
  const { p, x, was } = await two(k, '300'), a = await desk(k); await choose(a, x); for (const v of ['100000000.01', '999999999.99']) { await pass(a, 'SIM-L', v); await has(a, '系统只能记 0.01 到 100,000,000.00 元', v); eq(await a.p.locator(DLG).count(), 0, v + ' 弹了确认框'); }
  eq(await js(a, async id => { const r = Todo.rows().find(r => r.id === id), out = []; for (const real of [10000000001, 30000.5, -30000, NaN, 0, '30000', 29999]) out.push((await Todo.end(r, { st: 'ok', real, no: 'SIM-L' })).no ? 1 : 0, await TopUp.settle(id, { st: 'ok', real }) ? 0 : 1); return out.join(''); }, x), '1'.repeat(14), '直接调用'); await books(k, [x], was, 'wait');
  await js(p, () => TopUp.S.set('params', { topup: '100000000' })); eq(await js(p, async () => [(await TopUp.make(10000000001)).e, (await TopUp.make(1.5)).e, (await TopUp.make(10000000000)).o.fen].join('|')), '金额太大了，最多 100,000,000.00 元|金额太大了，最多 100,000,000.00 元|10000000000', '开单'); eq(await js(p, async () => { const o = TopUp.all().slice(-1)[0]; await TopUp.pic(o.id); TopUp.S.set('topups', TopUp.all().map(y => (y.id === o.id ? { ...y, fen: 10000000001 } : y))); return (await TopUp.submit(o.id)).st; }), 'new', '超范围还能提交');
});
test('十二轮02 固定示例里的充值也一样：差一分不能存入；一致才能，用户的零钱和账单跟着变', WEB, async k => {
  await k.as('fin'); const was = await bal(k), a = await desk(k); await a.p.locator('main .adm-q').first().locator('button').first().click(); await pass(a, 'SIM-F', '499.99'); await has(a, '少了 0.01 元', '示例'); eq(await js(a, async () => !!(await Todo.end(Todo.rows()[0], { st: 'ok', real: 49999, no: 'SIM-F' })).no), true, '直接调用'); eq(await bal(k), was, '余额'); await pass(a, 'SIM-F', '500'); await yes(a); eq(await bal(k), was + 50000, '存入后');
});
test('十二轮02 差额的那笔驳回：零钱不变，用户看到怎么处理；调低上限后，已经受理的等额原单照常存入', WEB, async k => {
  const { p, w, x, y, was } = await two(k, '300', '300'), a = await desk(k); await choose(a, x); await pass(a, 'SIM-D', '299.50'); await (await reject(a, '其他', '实收少了 0.50 元，已原路退回，请重新充值'))(); await front(p); await has(p, '实收少了 0.50 元', '用户看到'); await k.as('sup'); const s = await tab(k); await s.open(ST); await cap(s, '100'); await k.as('fin'); await a.open(TOP); await choose(a, y); await pass(a, 'SIM-E', '300'); await yes(a); await books(k, [x, y], was, 'rej,ok'); await front(w); await has(w, '已存入零钱', '网页');
});

/* ---------- 03 两个开关 ---------- */
const PAR = (k, o) => js(k, o => TopUp.S.set('params', { ...TopUp.S.get('params', {}), ...o }), o), GONE = '零钱暂未开放';
for (const [name, e] of Object.entries(E)) test('十二轮03 ' + name + '：零钱和充值四种组合，直接打开、刷新都对', e.size, async k => {
  const top = name === 'App' ? 'app/TopUp.html?clean=1' : 'web/WebWallet.html?clean=1&start=up', cash = name === 'App' ? 'app/Withdraw.html?clean=1' : 'web/WebWallet.html?clean=1'; await k.open(top);
  for (const [wallet, recharge, up, out] of [['开启', '开启', 1, 1], ['开启', '停用', 0, 1], ['关闭', '开启', 0, 0], ['关闭', '停用', 0, 0]]) { const m = wallet + recharge; await k.open(top); await PAR(k, { wallet, recharge }); for (const go of [() => k.open(top), () => k.p.reload().then(() => k.wait(100))]) { await go(); eq(await js(k, () => TopUp.on()), !!up, m + ' TopUp.on'); eq(await k.p.getByText('下一步', { exact: true }).locator('visible=true').count() > 0, !!up, m + ' 能不能填'); await has(k, up ? '充值' : out ? '现在不能充值' : GONE, m); if (!out) ok(!(await k.has('照常。')) && !(await k.has('提现和零钱的其他功能')), m + ' 还说其他零钱功能正常'); } await k.open(cash); eq(await k.has(GONE), !out, m + ' 提现'); await k.open(name === 'App' ? 'app/Bills.html?clean=1' : 'web/WebBills.html?clean=1'); ok(!(await k.has(GONE)), m + ' 账单'); }
});
for (const [name, e] of Object.entries(E)) for (const [how, init] of TWO) test('十二轮03 ' + name + '：关闭零钱总开关，草稿、旧窗口都不能提交；已转账的看到核对说明，已提交的照常核对；恢复后接着用（' + how + '）', e.size, async k => {
  await k.as('sup'); const a = await tab(k), q = await tab(k, e.size, init), d = await tab(k, e.size, init), n = await tab(k, e.size, init); await a.open(ST); const x = await sent(q, e, '300'), y = await start(d, e, '200'); await e.shot(d); await e.open(n); await e.type(n, '100'); const was = await bal(k); await front(a); await field(a, '零钱功能').selectOption('关闭'); await press(a, '保存修改'); for (const s of ['充值、提现都停', '还没提交的 1 笔停在原处，不作废', '等核对的 1 笔照常核对']) await has(a, s, '保存前'); await press(a, '保存'); eq(await field(a, '充值').inputValue(), '开启', '充值开关被一起改了');
  await front(d); /* 旧窗口自己重画过（例如提示条消失）就已经换成说明了，按钮还在才点 */ if (init && await d.p.getByText('我已转账，提交', { exact: true }).locator('visible=true').count()) await e.send(d); await d.wait(100); const t = await d.text(); for (const s of [GONE, '不要再转一次', '200.00', y, (await one(d, y)).code, '已保留', '还没有提交', '客服']) ok(t.includes(s), '草稿窗口没有「' + s + '」'); ok(!t.includes('我已转账，提交'), '还能提交'); ok(!t.includes('照常。提现'), '说提现正常'); await front(n); if (init && await n.p.getByText('下一步', { exact: true }).locator('visible=true').count()) await e.next(n); await has(n, GONE, '没开单的窗口'); eq(await list(a), '30000 wait，20000 new', '单子');
  await q.p.reload(); await q.wait(100); await has(q, '等财务核对', '已提交的'); await has(q, x, '已提交的单号'); await k.as('fin'); const f = await desk(k); await choose(f, x); await pass(f, 'SIM-A', '300'); await yes(f); await books(k, [x], was, 'ok'); await q.p.reload(); await q.wait(100); if (name === 'App') await has(q, '已存入零钱', '关着的时候存入');
  await k.as('sup'); await front(a); await a.open(ST); await field(a, '零钱功能').selectOption('开启'); await save(a); if (name === 'App') await d.open('app/TopUpPay.html?clean=1&o=' + y); else await d.p.reload().then(() => d.wait(120)); await has(d, '¥ 200.00', '恢复后'); await e.send(d); await has(d, '等财务核对', '恢复后提交');
});
test('十二轮03 只关甲的零钱：乙照常；入口一起藏起来，切回甲还是关的；帮助页留着核对说明；功能开关里关掉也算', APP, async k => {
  const id = await start(k, E.App, '300'); await PAR(k, { wallet: '关闭' }); await k.open('app/Me.html?clean=1'); ok(!(await k.has('零钱')) && !(await k.has('钱包')), '入口还在'); await k.open('app/Help.html?clean=1'); for (const s of ['没完结的充值', id, '不要再转一次']) await has(k, s, '帮助页'); await js(k, () => Page.sample.set('b')); await k.open('app/TopUp.html?clean=1'); await has(k, '下一步', '乙'); ok(!(await k.has(id)), '乙看到了甲的单'); await k.open('app/Me.html?clean=1'); ok(await k.has('钱包') || await k.has('零钱'), '乙的入口'); await js(k, () => Page.sample.set('')); await k.wait(100); ok(!(await k.has('钱包')), '切回甲'); await k.open('app/TopUp.html?clean=1'); await has(k, GONE, '甲');
  await PAR(k, { wallet: '开启' }); await k.open('app/TopUp.html?clean=1'); await has(k, '下一步', '恢复'); await k.open('app/Help.html?clean=1'); ok(!(await k.has('没完结的充值')), '恢复后帮助页还在提示'); await js(k, () => Feat.set('wallet', false)); await k.open('app/TopUp.html?clean=1'); await has(k, GONE, '功能开关'); eq(await js(k, () => TopUp.on()), false, '功能开关关了还能充值');
});
test('十二轮03 参数设置里写清楚两个开关合起来的效果', WEB, async k => {
  await k.as('sup'); await k.open(ST); await has(k, '现在：能充值。能提现，能看账单', '都开'); await field(k, '充值').selectOption('停用'); await k.wait(30); await has(k, '保存以后：不能充值。能提现，能看账单', '只停充值'); await field(k, '零钱功能').selectOption('关闭'); await k.wait(30); await has(k, '保存以后：零钱关着，充值、提现都不能用', '都关'); await field(k, '充值').selectOption('开启'); await k.wait(30); await has(k, '「充值」选什么都一样', '只关零钱');
});

/* ---------- 04 谁能改开关 ---------- */
const four = k => js(k, () => { Page.store.load(); const p = TopUp.S.get('params', {}); return [TopUp.on(), p.wallet, p.recharge, p.topup].join(); }), logs = k => js(k, () => { Page.store.load(); return Adm.logs().map(r => r.c); });
test('十二轮04 客服、运营、财务主管、财务：开关和上限只能看，写明谁能改；第十六轮起其他参数也只有系统管理员能改', WEB, async k => {
  for (const [who, name] of [['cs', '小何（客服）'], ['ops', '阿明（运营）'], ['fin', '陈立（财务主管）'], ['acc', '许静（财务）']]) { await k.as(who); await k.open(ST); for (const f of ['零钱功能', '充值', CAP]) ok(await field(k, f).isDisabled(), name + ' 能动 ' + f); for (const s of ['你现在是' + name, '只能看', '能改的是系统管理员']) await has(k, s, name); ok(await field(k, '财务工作时间').isDisabled() && !(await k.p.getByRole('button', { name: '保存修改' }).count()), name + ' 能改别的参数'); eq(await four(k), 'true,,,', name + ' 之后的开关'); await k.open('admin/AdmFeatures.html?clean=1'); ok(await k.p.getByRole('switch', { name: '零钱', exact: true }).isDisabled(), name + ' 能在功能开关里关零钱'); }
  eq((await logs(k)).length, 0, '日志');
});
test('十二轮04 系统管理员能改开关，但不能确认充值；财务能确认充值，但不能改开关', WEB, async k => {
  await k.as('sup'); await k.open(ST); await sw(k, '停用'); eq(await js(k, () => TopUp.on()), false, '停用'); const c = (await logs(k))[0]; eq([c[1], c[2], c[3], c[4]].join('|'), '系统管理员|修改零钱和充值开关|示例品牌甲|充值：开启 → 停用。结果：成功', '日志'); ok(/^12-28 \d\d:/.test(c[0]), '时间'); await k.open(TOP); await has(k, '这一页只能看', '系统管理员在充值确认'); eq(await js(k, () => ['sup', 'fin', 'acc', 'cs', 'ops'].map(w => { Adm.set(w); return +Adm.can('entry') + '' + +Adm.can('topup'); }).join()), '10,01,01,00,00', '两项权限分开');
});
for (const [how, init] of TWO) for (const [w, step] of [['点保存前', 0], ['确认框打开后', 1]]) test('十二轮04 ' + w + '被换成客服：不保存，还是原来的值，说明原因，拒绝也记一条；一起改的其他项留着，换回系统管理员能存（' + how + '）', WEB, async k => {
  await k.as('sup'); const a = await tab(k, null, init); await a.open(ST); await put(a, '财务工作时间', '示例时间'); await field(a, '充值').selectOption('停用'); await a.wait(30); if (step) await press(a, '保存修改'); const b = await tab(k); await b.as('cs'); await front(a);
  if (!step && !init) { eq(await a.p.getByRole('button', { name: '保存修改' }).count(), 0, '换成客服还有保存'); eq(await four(a), 'true,,,', '保存了'); eq((await logs(a)).length, 0, '没点却记了日志'); return; } // 收到通知时，画面马上变成只能看
  await press(a, step ? '保存' : '保存修改');
  for (const s of ['没有这项权限', '只有系统管理员能改', '还是原来的设置']) await has(a, s, '说明'); eq(await four(a), 'true,,,', '保存了'); const l = await logs(a); eq(l.length, 1, '日志'); eq([l[0][1], l[0][3], l[0][4]].join('|'), '小何|示例品牌甲|充值：开启 → 停用。结果：没有权限，没有改动', '拒绝的日志'); await a.tap('知道了'); eq(await field(a, '充值').inputValue(), '开启', '画面'); eq(await field(a, '财务工作时间').inputValue(), '示例时间', '其他修改没了'); await b.as('sup'); await front(a); await js(a, () => Page.now.forceUpdate()); await a.wait(60); await save(a); eq([await js(a, () => TopUp.hours()), await four(a)].join(), '示例时间,true,,,', '其他修改能单独保存');
});
test('十二轮04 登录过期时确认停用：不保存', WEB, async k => {
  await k.as('sup'); await k.open(ST); await field(k, '充值').selectOption('停用'); await press(k, '保存修改'); await js(k, () => Page.mem.set('gate', 'out')); await k.p.getByRole('button', { name: '保存', exact: true }).last().evaluate(e => e.click()); await k.wait(80); eq(await four(k), 'true,,,', '保存了'); eq((await logs(k)).length, 0, '不知道是谁，不该记名字');
});
for (const [name, e] of Object.entries(E)) test('十二轮04 ' + name + '：定时停用，时间没到一直提示、照常能提交；到了就停，草稿留着，已提交的照常；乙不受影响', e.size, async k => {
  await k.as('sup'); const a = await tab(k), p = await tab(k, e.size), q = await tab(k, e.size); await a.open('admin/AdmSettings.html?g=all'); await field(a, '充值').selectOption('定时停用'); await a.wait(30); await field(a, '几点停用充值').fill('2026-12-28T09:00'); await press(a, '保存修改'); await has(a, '停用时间要填完整，并且晚于现在', '过去的时间'); await field(a, '几点停用充值').fill('2026-12-28T20:00'); await press(a, '保存修改'); for (const s of ['开启 → 定时停用，12-28 20:00', '在这之前充值页会一直提示', '不发推送']) await has(a, s, '保存前'); await press(a, '保存'); ok((await logs(a))[0][4].includes('定时停用，12-28 20:00'), '日志'); eq(await js(a, () => TopUp.on()), true, '还没到就停了');
  await e.open(p); await has(p, '平台将在 12-28 20:00 停用充值', '填金额'); await e.type(p, '300'); await e.next(p); await has(p, '12-28 20:00 停用充值', '转账说明'); await e.shot(p); await e.send(p); await has(p, '等财务核对', '到时间前提交'); const y = await start(q, e, '200'); await e.shot(q);
  await front(a); await a.tap('演示'); await a.tap('到时间了'); await a.tap('收起'); await front(q); await has(q, '充值暂时停用', '到时间的草稿'); ok(!(await q.has('我已转账，提交')), '还能提交'); eq((await one(q, y)).st, 'new', '草稿'); eq((await orders(q))[0].st, 'wait', '已提交的'); await js(q, () => Page.sample.set('b')); await e.open(q); ok(!(await q.has('停用')), '乙也有提示'); await js(q, () => Page.sample.set('')); await front(a); await a.wait(100); await sw(a, '开启'); eq(await js(a, () => TopUp.on() + TopUp.soon()), 'true', '恢复');
});
test('十二轮04 马上停用的确认框写清楚影响几笔，不和定时停用混在一起', WEB, async k => {
  await k.as('sup'); const w = await tab(k); await sent(w, E.网页版, '300'); const v = await tab(k); await start(v, E.网页版, '200'); await front(k); await k.open(ST); await field(k, '充值').selectOption('停用'); await press(k, '保存修改'); for (const s of ['马上停用', '不等他们办完', '还没提交的 1 笔停在原处，不作废', '等核对的 1 笔照常核对']) await has(k, s, '确认框'); await press(k, '保存'); await front(v); await has(v, '充值暂时停用', '正在填的用户马上看到');
});
