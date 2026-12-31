// 第十一轮：同一笔充值在两处修改、用户提交和后台确认接成同一单、停用充值
const { test, eq, ok, APP, WEB } = require('../test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(60); }, txt = async k => (await k.text()).replace(/\s+/g, ' ');
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const ST = 'admin/AdmSettings.html?clean=1', CAP = '单笔充值最多', field = (k, l) => k.p.getByLabel(l, { exact: true }).first(), put = async (k, l, v) => { await field(k, l).fill(v); await k.wait(30); };
const press = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last().click().then(() => k.wait(60)), save = async k => { await press(k, '保存修改'); await press(k, '保存'); eq(await k.p.locator(DLG).count(), 0, '弹窗没关'); };
const cap = async (a, v) => { await front(a); await put(a, CAP, v); await save(a); };
const orders = k => js(k, () => { const S = Page.sample.of(Page.store, 1); S.load(); return S.get('topups', []); }), live = async k => (await orders(k)).filter(o => o.st === 'new' || o.st === 'wait'), oid = k => new URL(k.p.url()).searchParams.get('o');
/* 两端的充值：type 填金额，next 点下一步，shot 传截图，send 提交，edit 返回修改，pay 看转账说明里的金额，done 看结果里的金额 */
const E = {
  App: { size: APP, open: k => k.open('app/TopUp.html?clean=1'), type: async (k, v) => { for (let i = 0; i < 14 && !(await txt(k)).includes('¥ 0 '); i++) await k.p.getByRole('button', { name: /^(删除|⌫)$/ }).click(); for (const c of v) await k.p.getByRole('button', { name: c, exact: true }).last().click(); await k.wait(30); }, next: k => k.p.getByText('下一步', { exact: true }).last().click().then(() => k.wait(180)), at: async k => k.p.url().includes('TopUpPay.html'), shot: async k => { await k.p.locator('button:has-text("上传转账截图")').first().click(); await k.wait(60); await k.tap('从相册选'); await k.wait(60); }, send: k => k.p.getByText('我已转账，提交', { exact: true }).last().click().then(() => k.wait(210)), edit: k => k.tap('返回', { wait: 120 }) },
  网页版: { size: WEB, open: async k => { await k.open('web/WebWallet.html?clean=1'); await k.tap('充值', { in: '.ww-bal' }); }, type: (k, v) => put(k, '充值金额（元）', v), next: k => press(k, '下一步'), at: k => k.has('转账并上传凭证'), shot: k => press(k, '上传转账截图'), send: k => press(k, '我已转账，提交'), edit: k => press(k, '返回修改') }
};
const TOP = 'admin/AdmTopup.html', pays = (k, name) => (name === 'App' ? k.p.url().includes('TopUpPay.html') : k.has('转账并上传凭证'));
const say = async k => { const d = k.p.locator(DLG); return (await d.count() ? await d.last().innerText() : await k.text()).replace(/\s+/g, ' '); };
const has = async (k, t, w) => { const s = await say(k); ok(s.includes(t), w + '，应有「' + t + '」：' + s.slice(0, 200)); };
const start = async (k, e, v) => { await e.open(k); await e.type(k, v); await e.next(k); return oid(k); };
const sent = async (k, e, v) => { const id = await start(k, e, v); await e.shot(k); await e.send(k); return id; };
const same = async (k, u, size, init) => { const b = await tab(k, size, init); await b.p.goto(u); await b.wait(120); return b; };
const one = async (k, id) => (await orders(k)).find(o => o.id === id), list = async k => (await orders(k)).map(o => [o.fen, o.st].join(' ')).join('，');
/* 余额和账单另开一页账单来看，等于重新打开 */
const book = async (k, fn, x) => { const b = await tab(k); await b.open('app/Bills.html?clean=1'); const v = await js(b, fn, x); await b.p.close(); return v; }, bal = k => book(k, () => Acct.bal()), bills = (k, id) => book(k, id => Acct.bills().filter(b => b.id === id), id);
/* 财务页：选中一笔，填流水号和到账金额，点存入，确认 */
const rowOf = (a, code) => a.p.evaluate(code => Todo.rows().findIndex(r => r.code === code), code);
const choose = async (a, id) => { const o = await one(a, id), i = await rowOf(a, o.code); ok(i >= 0, '待办里没有 ' + o.code); await a.p.locator('main .g > section').first().locator('button').nth(i).click(); await a.wait(40); await has(a, id, '选中的不是这一笔'); };
const box = (a, i) => a.p.locator('main input:not([type=checkbox])').nth(i), fill = async (a, no, v) => { await box(a, 0).fill(no); await box(a, 1).fill(v); await a.p.locator('main input[type=checkbox]').first().check(); await a.wait(20); };
const pass = async (a, no, v) => { await fill(a, no, v); await a.p.locator('main button').filter({ hasText: /^(存入零钱|按实际到账存入)$/ }).click(); await a.wait(40); }, yes = a => a.p.locator(DLG).last().getByRole('button', { name: '存入零钱' }).click().then(() => a.wait(80));
const reject = async (a, why, memo) => { await a.p.locator('main button').filter({ hasText: /^驳回$/ }).first().click(); await a.wait(40); const d = a.p.locator(DLG).last(); if (why) await d.locator('select').selectOption(why); if (memo) await d.locator('textarea').fill(memo); return () => d.getByRole('button', { name: '确认驳回', exact: true }).click().then(() => a.wait(80)); };
const menu = async a => +(await a.p.locator('.adm-links a', { hasText: '充值确认' }).innerText()).replace(/\D/g, '');

/* ---------- 01 同一笔在两处修改 ---------- */
for (const [name, e] of Object.entries(E)) {
  for (const [how, init] of TWO) test('十一轮01 ' + name + '：两边都在改同一笔，一边改成 100，另一边停下，不会再按 300 开单（' + how + '）', e.size, async k => {
    const a = await start(k, e, '300'), b = await same(k, k.p.url(), e.size, init); await e.edit(b); await front(k); await e.edit(k); await e.type(k, '100'); await e.next(k); const n = oid(k); eq(await list(k), '30000 void，10000 new', '改完');
    await front(b); if (init) await e.next(b); await has(b, '这笔充值的金额改过了', '旧页面'); ok(!(await pays(b, name)), '旧页面往下走了'); ok(!(await b.p.getByText('下一步', { exact: true }).locator('visible=true').count()), '还能点下一步');
    await b.p.reload(); await b.wait(120); await has(b, '这笔充值的金额改过了', '刷新以后'); eq(await list(k), '30000 void，10000 new', '多开了单');
    await b.tap('看改过的那一笔', { wait: 150 }); eq(oid(b), n, '看改过的'); await has(b, '100.00', '金额'); await has(b, (await one(k, n)).code, '附言'); ok(a !== n, '单号没换');
  });
  test('十一轮01 ' + name + '：停下以后，自己选「另开一笔」才会有新单，原来那笔不动', e.size, async k => {
    await start(k, e, '300'); const b = await same(k, k.p.url(), e.size, DEAF); await e.edit(b); await front(k); await e.edit(k); await e.type(k, '100'); await e.next(k); await front(b); await e.next(b); await b.tap('另开一笔', { wait: 80 }); eq((await orders(k)).length, 2, '点另开一笔还没填金额就开了单');
    await e.type(b, '88.88'); await e.next(b); ok(await pays(b, name), '另开的不能继续'); eq(await list(k), '30000 void，10000 new，8888 new', '另开以后');
  });
  test('十一轮01 ' + name + '：一边已上传截图停在转账说明，另一边改金额；旧的不能提交，返回修改也停下', e.size, async k => {
    await start(k, e, '300'); await e.shot(k); const b = await same(k, k.p.url(), e.size, DEAF); await e.edit(b); await e.type(b, '100'); await e.next(b); await front(k); await k.p.reload(); await k.wait(120); await has(k, '金额改过了', '转账说明'); eq(await list(k), '30000 void，10000 new', '状态');
    const c = await same(k, k.p.url(), e.size, DEAF); await has(c, '不要按它转账', '另一个旧页面'); eq((await live(k)).length, 1, '有效笔数');
  });
  test('十一轮01 ' + name + '：没有改金额、连点、刷新，都还是原来那一笔', e.size, async k => {
    const a = await start(k, e, '300'); for (let i = 0; i < 2; i++) { await e.edit(k); if (name === 'App') { await k.p.reload(); await k.wait(120); } await js(k, () => { const l = [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '下一步'); l.forEach(b => { b.click(); b.click(); }); }); await k.wait(200); eq(oid(k), a, '换了单号'); } eq(await list(k), '30000 new', '多开了单');
    await e.edit(k); await e.type(k, '200'); await js(k, () => { const b = [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '下一步').pop(); b.click(); b.click(); }); await k.wait(200); eq(await list(k), '30000 void，20000 new', '改金额时连点');
  });
  for (const [st, word, go] of [['wait', '这笔充值已经提交', '看进度'], ['off', '这笔充值已经撤回', '另开一笔'], ['ok', '财务已经处理', '看结果'], ['rej', '财务已经处理', '看结果']]) test('十一轮01 ' + name + '：旧页面在改，这笔已经' + { wait: '提交', off: '撤回', ok: '存入', rej: '驳回' }[st] + '，停下说明，不另开', e.size, async k => {
    const id = await start(k, e, '300'), b = await same(k, k.p.url(), e.size, DEAF); await e.edit(b); await e.type(b, '100'); await k.p.bringToFront(); if (st === 'off') await js(k, id => TopUp.cancel(id), id); else { await e.shot(k); await e.send(k); if (st !== 'wait') { const a = await tab(k); await a.open(TOP); await js(a, ([id, st]) => TopUp.settle(id, { st, real: 30000, why: '示例原因', by: '示例', done: '12-28 10:40' }), [id, st]); } }
    await front(b); await e.next(b); await has(b, word, '点下一步'); eq(await list(k), '30000 ' + st, '多开了单'); ok(await b.p.getByText(go, { exact: true }).last().isVisible(), '没有入口'); if (st !== 'off') ok(await b.p.getByText('另开一笔', { exact: true }).last().isVisible(), '没有另开一笔');
    await b.p.reload(); await b.wait(120); ok(!(await b.p.getByText('下一步', { exact: true }).locator('visible=true').count()), '刷新后又能填'); eq(await list(k), '30000 ' + st, '刷新后多开了单');
  });
}
test('十一轮01 App 用浏览器返回：改过、提交过的那一笔都停下；没有这一笔、换了品牌也停下', APP, async k => {
  const a = await start(k, E.App, '300'); await k.p.goBack(); await k.wait(150); await E.App.type(k, '100'); await E.App.next(k); const n = oid(k); ok(n !== a, '返回后改金额'); await E.App.shot(k); await E.App.send(k); await k.p.goBack(); await k.wait(150); ok(!(await k.has('下一步')), '提交后返回还能改'); await has(k, '这笔充值已经提交', '提交后返回'); eq(await list(k), '30000 void，10000 wait', '单子');
  await k.open('app/TopUp.html?clean=1&o=CZ1'); await has(k, '没有找到这笔充值', '不认识的单号'); ok(!(await k.has('下一步')) && !/\d\.\d\d/.test(await txt(k)), '还能继续'); const c = await tab(k, APP, DEAF); await c.open('app/TopUp.html?clean=1'); await E.App.type(c, '300'); await E.App.next(c); await E.App.edit(c); await js(c, () => Page.sample.set('b')); await c.wait(150); await has(c, '没有找到这笔充值', '换品牌'); eq((await orders(c)).length, 0, '乙多了单');
});

/* ---------- 02 用户提交和后台确认 ---------- */
test('十一轮02 App 300、网页 88.88 各进待办一次；计数、数据概览、交易流水一致；草稿、作废、撤回不进；甲、乙分开', WEB, async k => {
  await k.as('fin'); const a = await tab(k), p = await tab(k, APP), w = await tab(k); await a.open(TOP); eq(await menu(a), 5, '原来'); const x = await sent(p, E.App, '300'), y = await sent(w, E.网页版, '88.88'); await start(p, E.App, '66'); await E.App.edit(p); await E.App.type(p, '77'); await E.App.next(p); const z = await sent(p, E.App, '55'); await js(p, id => TopUp.cancel(id), z);
  await front(a); eq(await js(a, () => Todo.rows().map(r => r.id).join()), [y, x].concat(await js(a, () => Todo.rows().slice(2).map(r => r.id))).join(), '顺序'); eq(await js(a, () => Todo.rows().length), 7, '笔数'); eq(await menu(a), 7, '菜单计数'); await has(a, '等核对 7 笔', '页面计数'); for (const s of ['CZ4817', 'CZ4791']) ok(await js(a, s => Todo.rows().some(r => r.code === s), s), '示例没了 ' + s);
  for (const [id, v] of [[x, '300.00'], [y, '88.88']]) { await choose(a, id); await has(a, '¥ ' + v, '详情金额'); await has(a, '附言 ' + (await one(a, id)).code, '详情附言'); }
  await a.open('admin/AdmHome.html?clean=1'); await has(a, '合计 23,988.88 元', '数据概览'); await a.open('admin/AdmTrades.html?clean=1'); for (const id of [x, y]) eq(await a.p.getByText(id, { exact: true }).count(), 1, '交易流水 ' + id); eq(await a.p.getByText(z, { exact: true }).count(), 0, '撤回的也在流水里');
  await js(a, () => Page.sample.set('b')); await a.open(TOP); eq(await menu(a), 5, '乙的计数'); eq(await js(a, () => Todo.rows().length), 5, '乙看到了甲的');
});
for (const [how, init] of TWO) test('十一轮02 存入：进度、余额、账单、流水、日志是同一单；刷新重试不重复，同一流水号不能再用（' + how + '）', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP, init), w = await tab(k, null, init), x = await sent(p, E.App, '300'), y = await sent(w, E.网页版, '88.88'), was = await bal(p), a = await tab(k); eq((await bills(p, x))[0].st, '待核对', '提交后的账单'); await a.open(TOP); await choose(a, x); await pass(a, 'B-1', '300'); await has(a, x, '确认框没写单号'); await yes(a); eq(await bal(a), was + 30000, '余额'); eq((await one(a, y)).st, 'wait', '另一笔'); eq(await box(a, 0).inputValue(), '', '流水号带给了下一笔');
  await front(p); if (init) await p.p.reload().then(() => p.wait(120)); await has(p, '已存入零钱', '进度'); await has(p, x, '进度单号'); await p.tap('看这笔账单', { wait: 150 }); for (const s of [x, '+300.00', '成功', (await one(p, x)).code]) await has(p, s, '账单'); eq((await bills(p, x)).length, 1, '账单笔数'); await p.open('app/Wallet.html?clean=1'); await has(p, '1,586.50', '钱包余额');
  await front(a); await choose(a, y); for (const s of ['B-1', ' b-1 ']) { await fill(a, s, '88.88'); await a.p.locator('main button').filter({ hasText: /^存入零钱$/ }).click(); await a.wait(40); await has(a, '这个流水号已经用过了', '流水号 ' + s); } eq((await one(a, y)).st, 'wait', '同流水存入了');
  await a.p.reload(); await a.wait(100); eq(await js(a, ([id]) => [Todo.rows().some(r => r.id === id), Todo.end({ k: id, id, a: '300.00', code: '', s: '12-28 10:37' }, { st: 'ok', real: 30000, no: 'B-7' }), TopUp.settle(id, { st: 'ok', real: 30000 })].join(), [x]), 'false,false,false', '重放'); eq(await bal(a), was + 30000, '重复入账'); ok(!(await js(a, () => Todo.used('B-7'))), '没存入却占了流水号');
  await has(a, x, '处理过的'); await a.open('admin/AdmTrades.html?clean=1'); ok((await a.p.locator('tr', { hasText: x }).innerText()).includes('成功'), '交易流水'); const l = (await js(a, () => Adm.logs())).filter(r => r.c[3] === x); eq(l.length, 1, '日志条数'); ok(l[0].c[4].includes('B-1') && l[0].c[0] > '12-28 10:37', '日志 ' + l[0].c);
});
test('十一轮02 驳回：用户看到原因，零钱不变；选「其他」要写说明；驳回的单不能再存入、再撤回', WEB, async k => {
  await k.as('acc'); const p = await tab(k, APP), w = await tab(k), x = await sent(p, E.App, '300'), y = await sent(w, E.网页版, '88.88'), was = await bal(p), a = await tab(k); await a.open(TOP); await choose(a, x); await (await reject(a, '付款人不是本人', '请用本人的卡'))(); await choose(a, y); const go = await reject(a, '其他'); await go(); await has(a, '请写给用户看的说明', '其他'); eq((await one(a, y)).st, 'wait', '没写说明就驳回了'); await a.p.locator(DLG + ' textarea').fill('示例说明'); await go();
  await front(p); await has(p, '付款人不是本人。请用本人的卡', 'App 的原因'); ok(!(await p.has('撤回这次充值')), '还能撤回'); await front(w); await has(w, '示例说明', '网页的原因'); eq(await bal(p), was, '余额变了'); eq([(await bills(p, x))[0].st, (await bills(p, y))[0].st].join(), '已驳回,已驳回', '账单'); eq(await js(a, id => TopUp.settle(id, { st: 'ok', real: 1 }) || TopUp.cancel(id), x), false, '还能改'); await w.open('web/WebBills.html?clean=1&q=' + y); await w.p.getByText('充值到零钱').locator('visible=true').first().click(); await w.wait(60); await has(w, '示例说明', '网页账单'); await w.tap('看充值进度', { wait: 150 }); await has(w, '没有通过', '网页进度');
});
test('十一轮02 两个窗口先后确认：同一笔只存一次，也不能一边存入一边驳回', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP), x = await sent(p, E.App, '300'), y = await sent(p, E.App, '200'), was = await bal(p), a = await tab(k, null, DEAF), b = await tab(k, null, DEAF); for (const t of [a, b]) { await t.open(TOP); await choose(t, x); } await pass(a, 'B-1', '300'); await b.p.bringToFront(); await pass(b, 'B-2', '300'); await yes(b); await a.p.bringToFront(); await yes(a); await has(a, '已经在别处处理过', '第二次'); eq(await bal(p), was + 30000, '余额');
  for (const t of [a, b]) { await t.open(TOP); await choose(t, y); } const no = await reject(a); await b.p.bringToFront(); await pass(b, 'B-3', '200'); await yes(b); await a.p.bringToFront(); await no(); await has(a, '已经在别处处理过', '存入后驳回'); eq([(await one(p, y)).st, await bal(p)].join(), 'ok,' + (was + 50000), '结果');
});
test('十一轮02 确认时权限没了、登录过期、用户刚撤回，都不生效；财务处理完，用户不能再撤回', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP, DEAF), x = await sent(p, E.App, '300'), was = await bal(p), a = await tab(k, null, DEAF); await a.open(TOP); await choose(a, x); await pass(a, 'B-1', '300'); await k.as('cs'); await a.p.bringToFront(); await yes(a); await has(a, '没有这项权限', '撤权'); eq([(await one(p, x)).st, await bal(p)].join(), 'wait,' + was, '撤权后'); await k.as('fin');
  await a.open(TOP); await choose(a, x); await pass(a, 'B-1', '300'); await js(k, () => Page.mem.set('gate', 'out')); await a.p.bringToFront(); await js(a, () => Page.mem.set('gate', 'out')); await yes(a); eq((await one(p, x)).st, 'wait', '过期后'); for (const t of [k, a]) await js(t, () => Page.mem.set('gate', ''));
  await a.open(TOP); await choose(a, x); await pass(a, 'B-1', '300'); await p.p.bringToFront(); await p.tap('撤回这次充值'); await p.tap('撤回', { wait: 150 }); await a.p.bringToFront(); await yes(a); await has(a, '用户刚刚撤回了', '撤回'); eq([(await one(p, x)).st, await bal(p)].join(), 'off,' + was, '撤回后'); ok(!(await js(a, () => Todo.used('B-1'))), '占了流水号');
  const y = await sent(p, E.App, '200'); await p.tap('撤回这次充值'); await a.open(TOP); await choose(a, y); await pass(a, 'B-1', '200'); await yes(a); await p.p.bringToFront(); await p.tap('撤回', { wait: 150 }); await has(p, '不能再撤回', '处理后撤回'); eq([(await one(p, y)).st, await bal(p)].join(), 'ok,' + (was + 20000), '处理后');
});
test('十一轮02 两笔金额一样，倒着处理：一笔驳回，一笔按实际到账存入，各是各的', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP), w = await tab(k), x = await sent(p, E.App, '300'), y = await sent(w, E.网页版, '300'), was = await bal(p), a = await tab(k); await a.open(TOP); await choose(a, y); await pass(a, 'B-1', '299.50'); await has(a, '按实际到账存入', '确认框'); await yes(a); eq((await one(a, x)).st, 'wait', '带上了另一笔'); await choose(a, x); await (await reject(a, '重复提交'))();
  eq([(await one(a, y)).st, (await one(a, y)).real, (await one(a, x)).st, await bal(a)].join(), 'ok,29950,rej,' + (was + 29950), '结果'); await front(w); await has(w, '299.50', '网页看到实际到账'); await has(w, '300.00', '网页看到申请'); await front(p); await has(p, '重复提交', 'App 原因'); eq((await bills(p, y))[0].fen, 29950, '账单'); ok(await js(a, () => Todo.rows().some(r => r.code === 'CZ4791')), '同金额的示例被处理了');
});
for (const [how, init] of TWO) test('十一轮02 填了一半，这笔在别处处理或撤回，或新来一笔：流水号不带给别人（' + how + '）', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP), x = await sent(p, E.App, '300'), a = await tab(k, null, init); await a.open(TOP); await choose(a, x); await fill(a, 'B-9', '300'); await js(p, id => TopUp.cancel(id), x); await front(a); if (init) await box(a, 1).fill('301').then(() => a.wait(40)); await has(a, '用户已经撤回', '说明'); eq(await box(a, 0).inputValue(), '', '带给了下一笔');
  await js(a, () => Page.sample.of(Page.store).set('adm-topup', { done: { 1: { st: 'rej' }, 2: { st: 'rej' }, 3: { st: 'rej' }, 4: { st: 'rej' }, 5: { st: 'rej' } }, used: [] })); await a.p.reload(); await a.wait(80); await has(a, '都处理完了', '空'); const y = await sent(p, E.App, '100'); await front(a); if (init) await js(a, () => Page.now.forceUpdate()).then(() => a.wait(40)); await has(a, y, '新来的'); await fill(a, 'B-8', '100'); const z = await sent(p, E.App, '200'); await front(a); await box(a, 1).fill('100.00'); await a.wait(40); await has(a, '单号 ' + y, '换成了后来的'); eq(await box(a, 0).inputValue(), 'B-8', '自己填的没了'); ok(z !== y, '单号');
});

/* ---------- 03 停用充值和降低上限 ---------- */
const sw = async (a, v) => { await front(a); await field(a, '充值').selectOption(v); await a.wait(30); await save(a); };
for (const [name, e] of Object.entries(E)) for (const [how, init] of TWO) test('十一轮03 ' + name + '：停用后不能新开、改金额、提交草稿；草稿不作废，已送审的照常处理；恢复后接着用（' + how + '）', e.size, async k => {
  await k.as('sup'); const a = await tab(k), q = await tab(k, e.size, init), d = await tab(k, e.size, init), n = await tab(k, e.size, init); await a.open(ST); const x = await sent(q, e, '300'), y = await start(d, e, '200'); await e.shot(d); await e.open(n); await e.type(n, '100'); await sw(a, '停用');
  await front(n); if (init) await e.next(n); await has(n, '现在不能充值', '新开'); await front(d); if (init) await e.send(d); await has(d, '充值暂时停用', '草稿'); for (const s of ['200.00', y, (await one(d, y)).code, '已保留', '没有作废', '客服']) await has(d, s, '草稿的说明'); ok(!(await d.has('我已转账，提交')), '还能提交'); if (name === 'App') { await d.p.goto(d.p.url().replace('TopUpPay', 'TopUp')); await d.wait(120); await has(d, '充值暂时停用', '改金额'); } eq((await list(a)).includes('20000 new'), true, '草稿状态 ' + await list(a)); eq((await orders(a)).length, 2, '多开了单');
  await q.p.reload(); await q.wait(120); await has(q, '等财务核对', '已送审'); await k.as('fin'); const f = await tab(k); await f.open(TOP); await choose(f, x); await pass(f, 'B-1', '300'); await yes(f); await front(q); await q.p.reload(); await q.wait(120); await has(q, '已存入零钱', '停用时存入'); await k.open(name === 'App' ? 'app/Withdraw.html?clean=1' : 'web/WebWallet.html?clean=1'); if (name !== 'App') await k.tap('提现', { in: '.ww-bal' }); ok(!(await k.has('暂未开放')) && await k.has('提现'), '提现也停了');
  await k.as('sup'); await sw(a, '开启'); if (name === 'App') await d.open('app/TopUpPay.html?clean=1&o=' + y); else await d.p.reload().then(() => d.wait(120)); await has(d, '¥ 200.00', '恢复后'); await e.send(d); await has(d, '等财务核对', '恢复后提交');
});
test('十一轮03 降低上限不等于停用：已经开出来的照常提交；停用只影响这个品牌；改动写进操作日志', WEB, async k => {
  await k.as('sup'); const a = await tab(k), w = await tab(k); await a.open(ST); await has(a, '示例值，正式上限由各品牌自己定', '上限说明'); const x = await start(w, E.网页版, '300'); await cap(a, '100'); await front(w); await E.网页版.shot(w); await E.网页版.send(w); await has(w, '等财务核对', '降低上限后提交'); eq((await one(w, x)).fen, 30000, '金额'); await sw(a, '停用'); ok(JSON.stringify((await js(a, () => Adm.logs()))[0]).includes('充值：开启 → 停用'), '日志'); eq(await field(a, CAP).inputValue(), '100', '上限被改了');
  await js(a, () => Page.sample.set('b')); await a.wait(150); eq(await field(a, '充值').inputValue(), '开启', '乙也停了'); ok(await js(a, () => TopUp.on() && TopUp.cap() === 5000000), '乙的设置'); await js(a, () => Page.sample.set('')); await a.wait(150); eq(await js(a, () => TopUp.on()), false, '甲');
});
test('十一轮03 停用充值时，钱包、余额、账单和红包照常；从别处点「去充值」也看到说明', APP, async k => {
  await k.open('app/Wallet.html?clean=1'); await js(k, () => Page.sample.of(Page.store, 1).set('params', { recharge: '停用' })); for (const f of ['Wallet', 'Balance', 'Bills', 'SendPacket']) { await k.open('app/' + f + '.html?clean=1'); ok(!(await k.has('暂未开放')) && !(await k.has('现在不能充值')), f); } await k.open('app/TopUp.html?clean=1'); await has(k, '现在不能充值', '充值页'); ok(!(await k.has('下一步')), '还能填'); await k.tap('看账单', { wait: 120 }); ok(k.file().startsWith('Bills.html'), '账单'); await k.open('web/WebWallet.html?clean=1&start=up'); await has(k, '现在不能充值', '网页去充值');
});
