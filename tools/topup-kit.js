// 充值流程的小工具，第十一轮起的用例共用：两端怎么充值，财务怎么核对
const { eq, ok, APP, WEB } = require('./test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(60); }, txt = async k => (await k.text()).replace(/\s+/g, ' ');
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const ST = 'admin/AdmSettings.html?clean=1&g=all', CAP = '单笔充值最多', field = (k, l) => k.p.getByLabel(l, { exact: true }).first(), put = async (k, l, v) => { await field(k, l).fill(v); await k.wait(30); };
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
const choose = async (a, id) => { const o = await one(a, id), i = await rowOf(a, o.code); ok(i >= 0, '待办里没有 ' + o.code); await a.p.locator('main .adm-q').first().locator('button').nth(i).click(); await a.wait(40); await has(a, id, '选中的不是这一笔'); };
const box = (a, i) => a.p.locator('main input:not([type=checkbox])').nth(i), fill = async (a, no, v) => { await box(a, 0).fill(no); await box(a, 1).fill(v); await a.p.locator('main input[type=checkbox]').first().check(); await a.wait(20); };
const pass = async (a, no, v) => { await fill(a, no, v); await a.p.locator('main button').filter({ hasText: /^核对入账$/ }).click(); await a.wait(40); }, yes = a => a.p.locator(DLG).last().getByRole('button', { name: /^确认存入/ }).click().then(() => a.wait(80));
const reject = async (a, why, memo) => { await a.p.locator('main button').filter({ hasText: /^驳回$/ }).first().click(); await a.wait(40); const d = a.p.locator(DLG).last(); if (why) await d.locator('select').selectOption(why); if (memo) await d.locator('textarea').fill(memo); return () => d.getByRole('button', { name: '确认驳回', exact: true }).click().then(() => a.wait(80)); };
const menu = async a => +(await a.p.locator('.adm-links a', { hasText: '充值审核' }).innerText()).replace(/\D/g, '');
/* 后台改「充值」开关 */
const sw = async (a, v) => { await front(a); await field(a, '充值').selectOption(v); await a.wait(30); await save(a); };
/* 提交以后自己撤回是设计提案，默认不显示，要先打开 */
const undo = async p => { await js(p, () => { Feat.set('proposal', true); }); await p.wait(30); await p.tap('撤回这次充值'); };
module.exports = { undo, tab, DLG, js, front, txt, DEAF, TWO, ST, CAP, field, put, press, save, cap, orders, live, oid, E, TOP, pays, say, has, start, sent, same, one, list, book, bal, bills, rowOf, choose, box, fill, pass, yes, reject, menu, sw };
