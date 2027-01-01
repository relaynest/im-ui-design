// 第二十轮：两个窗口都开着时旧勾选不能再用、同一张单每一条没核清的流水都占着、正常办成不留待查日志
const { test, ok, eq, WEB } = require('../test.js');
const { tab, DLG, js, front, press, has } = require('../topup-kit.js');
const A = 'admin/', W = A + 'AdmWithdraw.html', NY = '宁远', HE = '何建军', FROM = '打款账户 B', S1 = 'SIM-A-2801', S2 = 'SIM-B-2802';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), slot = (k, t) => k.p.getByLabel(t, { exact: true }).first(), tick = k => k.p.locator(DLG + ' .k-agree input'), rest = (k, ms = 80) => k.p.waitForTimeout(ms);
/* 点完以后这个页面忙了一会儿，这时发出的占锁都晚到（画面越重越容易碰上）。加上 DEAF 就是还收不到别的窗口的通知 */
const LATE = () => { let to = 0; addEventListener('click', e => { if (/^(确认打款|退回零钱|审核通过|确认驳回)$/.test((e.target.textContent || '').trim())) to = Date.now() + 250; }, true); if (!window.LockManager) return; const R = LockManager.prototype.request; LockManager.prototype.request = function (...a) { const ms = to - Date.now(); return ms > 0 ? new Promise(y => setTimeout(y, ms)).then(() => R.apply(this, a)) : R.apply(this, a); }; };
const MISS = '(' + LATE + ')();addEventListener("storage",e=>e.stopImmediatePropagation(),true)', HOW = [['收到通知', LATE], ['没收到通知', MISS]];
const pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).first().click(); await k.wait(40); }, part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(40); };
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off());
const read = k => js(k, () => { Page.store.load(); const f = n => { const r = Payout.all().find(r => r.n === n); return [r.st, r.slip || ''].join(); }, r = Payout.req(), w = Payout.holds()[r.id]; return { id: r.id, ny: f('宁远'), he: f('何建军'), bal: Acct.bal(), bill: Acct.bill(r.id).st, now: w ? w.o.slip || w.to : '', wait: !!Payout.waiting(r.id), slips: (w ? [w, ...(w.more || [])] : []).map(s => s.o.slip).filter(Boolean).sort().join(), logs: Adm.logs().map(l => l.c[2] + (l.c[3] === r.id ? '' : '*')), left: Object.keys(localStorage).filter(x => x.startsWith('im-ui-demo-wd/')).length }; });
const no = (v, t) => v.logs.filter(l => l.startsWith(t)).length, all = v => JSON.stringify(v), toPay = async (k, n = NY) => { await k.open(W); await part(k, '待打款'); await pick(k, n); };
/* 填好流水号、传好回单，停在确认框 */
const form = async (k, n, slip, from) => { await toPay(k, n); if (from) { await k.p.getByLabel('从哪个账户打款').selectOption(from); await k.wait(30); } await slot(k, '付款流水号').fill(slip); if (await btn(k, '上传付款回单').count()) await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); };
const begin = async k => { await k.as('fin'); await k.open(W); await pick(k, NY); await press(k, '审核通过'); await rest(k, 300); return read(k); };
/* 用这个流水号打款，没有记上、也没收到结果，再按单号查 */
const lost = async (k, slip) => { await form(k, NY, slip); if (await tick(k).count()) await tick(k).check(); await js(k, () => Page.now.setState({ net: 'lost' })); await press(k, '确认打款'); await k.wait(60); await press(k, '按单号查结果'); await k.wait(60); };
/* 旧窗口：001 已经勾选核对过，停在最后一下之前 */
const old = async (a, x) => { await toPay(a); if (x === '退回') await press(a, '没转成功'); else await form(a, NY, 'SIM-003'); await has(a, 'SIM-001', '写上一次的流水号'); await tick(a).check(); await a.wait(30); return btn(a, x === '退回' ? '退回零钱' : '确认打款'); };
/* 另一张银行卡的单，审核通过，好拿来打款 */
const LIN = '林晓雨', lin = async k => { await k.open(W); await pick(k, LIN); await press(k, '审核通过'); await rest(k, 300); };
/* 补记都做完：没有还在等的、或者只剩先挂着的 */
const calm = async (k, left = 0) => { for (let i = 0; i < 60 && (await read(k)).left !== left; i++) await rest(k, 50); eq((await read(k)).left, left, '还没有着落的记录'); await k.wait(60); };
/* 两个窗口各用一条流水点了确认，正在排队就都关掉。返回时原单只显示其中一条 */
const both = async (k, go = [S1, S2]) => { const was = await begin(k), w = []; for (const s of go) { const a = await tab(k); if (s === '退回') { await toPay(a); await press(a, '没转成功'); } else await form(a, NY, s); w.push(a); } await hold(k); for (const [i, a] of w.entries()) { await front(a); await btn(a, go[i] === '退回' ? '退回零钱' : '确认打款').click(); await rest(a); } for (const a of w) await a.p.close(); await let_(k); await calm(k, go.length - 1); return was; };
const check = async (k, left = 0) => { await toPay(k); await press(k, '按单号查结果'); await calm(k, left); await k.p.reload(); await k.wait(120); };
/* 拿这条流水去办何建军那张：要拦住，说明里有原单号和这条流水，单子不动 */
const stop = async (k, slip, m) => { const was = await read(k); await form(k, HE, slip); eq(await btn(k, '确认打款').count(), 0, m + '：还能点确认'); for (const s of ['这个流水号还在待查', was.id, slip.trim().toUpperCase()]) await has(k, s, m); await press(k, '知道了'); await k.p.reload(); await k.wait(80); eq(all(await read(k)), all(was), m + '：有改动'); };

/* ---------- 01 旧勾选 ---------- */
for (const x of ['退回', '换号打款']) for (const [how, init] of HOW) test('二十轮01 核对过 001、停在' + x + '，别处又用 002 试过：两个窗口都开着，旧勾选也办不了（' + how + '，页面忙）', WEB, async k => {
  await begin(k); const a = await tab(k, null, init); await lost(k, 'SIM-001'); const B = await old(a, x); await front(k); await lost(k, 'SIM-002'); const was = await read(k); eq([was.now, was.wait].join(), 'SIM-002,false', '第二次');
  await front(a); if (await B.count()) await B.click(); await rest(a, 500); for (const s of ['打款记录变了', 'SIM-002', '没有改动']) await has(a, s, '说明'); eq(all(await read(a)), all(was), '动了'); await k.p.reload(); await k.wait(120); eq(all(await read(k)), all(was), '刷新后'); eq([was.ny, was.bal, was.bill].join(), 'p,,128650,待打款', '单子和零钱');
  await press(a, '重新核对'); await press(a, '没转成功'); eq(await tick(a).isChecked(), false, '重新打开还勾着'); await press(a, '退回零钱'); await has(a, '请先核对银行流水，再勾选', '没重新核对'); await tick(a).check(); await press(a, '退回零钱'); await rest(a, 500); const v = await read(a); eq([v.ny, v.bal - was.bal, v.slips, no(v, '提现结果待查') - no(was, '提现结果待查')].join(), 'back,,50000,,0', '重新核对以后只退一次');
});
test('二十轮01 同一个流水号又试了一次，两个窗口都开着，旧勾选也办不了', WEB, async k => {
  await begin(k); const a = await tab(k, null, MISS); await lost(k, 'SIM-001'); const B = await old(a, '退回'); await front(k); await lost(k, 'SIM-001'); const was = await read(k); await front(a); await B.click(); await rest(a, 500); await has(a, '打款记录变了', '说明'); eq(all(await read(a)), all(was), '动了');
});
test('二十轮01 换了操作的人：旧勾选不生效，也不留待查', WEB, async k => {
  await begin(k); const a = await tab(k, null, MISS); await lost(k, 'SIM-001'); const B = await old(a, '退回'); await js(k, () => Adm.set('acc')); const was = await read(k); await front(a); await B.click(); await rest(a, 500); await has(a, '没有生效', '说明'); eq(all(await read(a)), all(was), '动了');
});
test('二十轮01 旧窗口先排着队，轮到之前别处换成了 002：不办，也不留待查', WEB, async k => {
  await begin(k); const a = await tab(k, null, MISS); await lost(k, 'SIM-001'); const B = await old(a, '换号打款'), b = await tab(k); await form(b, NY, 'SIM-002'); await tick(b).check(); await js(b, () => Page.now.setState({ net: 'lost' }));
  await hold(k); await front(b); await btn(b, '确认打款').click(); await rest(b); await front(a); await B.click(); await rest(a, 400); await let_(k); await rest(a, 500); for (const s of ['这次没有改动', 'SIM-002']) await has(a, s, '说明'); const v = await read(a); eq([v.ny, v.bal, v.now, v.wait, v.left, no(v, '提现结果待查'), no(v, '确认打款')].join(), 'p,,128650,SIM-002,true,0,2,0', '轮到以后');
});
test('二十轮01 勾选核对过再换号打款，还在排队就刷新：同一个人接着办完，只办一次', WEB, async k => {
  await begin(k); const a = await tab(k); await lost(k, 'SIM-001'); const B = await old(a, '换号打款'); await hold(k); await front(a); await B.click(); await rest(a); await a.p.reload(); await rest(a, 150); await let_(k); await rest(a, 600); const v = await read(a); eq([v.ny, v.bal, v.wait, v.slips, v.left, no(v, '确认打款')].join(), 'done,SIM-003,128650,false,,0,1', '接着办'); eq(await btn(a, '按单号查结果').count(), 0, '多了一步');
});
test('二十轮01 旧勾选点下去就刷新：接着办时也要核对，还是办不了', WEB, async k => {
  await begin(k); const a = await tab(k, null, MISS); await lost(k, 'SIM-001'); const B = await old(a, '退回'); await front(k); await lost(k, 'SIM-002'); const was = await read(k); await hold(k); await front(a); await B.click(); await rest(a, 400); await a.p.reload(); await rest(a, 150); await let_(k); await rest(a, 600); const v = await read(a); eq([v.ny, v.bal, v.now, v.wait, v.left, no(v, '退回提现')].join(), [was.ny, was.bal, 'SIM-002', false, 0, 0].join(), '刷新后');
});
test('二十轮01 勾选过 001，改用 003 点了确认就关窗：先查 003，001 也还占着', WEB, async k => {
  await begin(k); const a = await tab(k); await lost(k, 'SIM-001'); const B = await old(a, '换号打款'); await hold(k); await front(a); await B.click(); await rest(a); await a.p.close(); await let_(k); await calm(k); const v = await read(k); eq([v.ny, v.now, v.wait, v.slips, v.bal].join(), 'p,,SIM-003,true,SIM-001,SIM-003,128650', '关窗以后'); for (const s of ['SIM-001', 'SIM-003']) await stop(k, s, s);
});

/* ---------- 02 每一条没核清的流水 ---------- */
test('二十轮02 两条流水都点过确认、都关了：查之前、查过一次、查过两次，别的单都不能用其中任何一条', WEB, async k => {
  const was = await both(k); let v = await read(k); eq([v.ny, v.bal, v.wait, v.slips, no(v, '提现结果待查')].join(), ['p,', was.bal, true, S1 + ',' + S2, 1].join(), '关窗以后'); await toPay(k); await has(k, '这张单还有 1 条付款流水没核清：' + (v.now === S1 ? S2 : S1) + '（' + FROM + '）', '原单上写着另一条');
  for (const s of [S1, S2]) await stop(k, s, '查之前 ' + s);
  await check(k); v = await read(k); eq([v.wait, v.slips, no(v, '提现结果待查')].join(), [true, S1 + ',' + S2, 2].join(), '轮到另一条'); for (const s of [S1, ' sim-b-2802 ']) await stop(k, s, '查过一次 ' + s);
  await check(k); v = await read(k); eq([v.wait, v.slips, v.left, v.ny, v.bal].join(), [false, S1 + ',' + S2, 0, 'p,', was.bal].join(), '都查过'); for (const s of [S1, S2]) await stop(k, s, '都查过 ' + s);
  await js(k, () => Page.sample.set('b')); await rest(k, 250); await js(k, () => Page.sample.set('')); await rest(k, 250); await stop(k, S1, '换过品牌再回来');
});
for (const s of [S1, S2]) test('二十轮02 别的单的确认框早就开着（' + s + '）：点确认时拦住，不记打款，能找到原单', WEB, async k => {
  const d = await tab(k, null, MISS); await k.as('fin'); await form(d, HE, s); await both(k); const was = await read(k); await front(d); await btn(d, '确认打款').click(); await rest(d, 500); for (const t of ['这个流水号还在待查', was.id, s]) await has(d, t, '说明'); eq(all(await read(d)), all(was), '动了'); await press(d, '看原单'); await has(d, was.id, '原单'); eq(await btn(d, '按单号查结果').count(), 1, '原单要先查');
});
test('二十轮02 对照：没用过的流水、另一个打款账户、另一个示例品牌，都照常能办', WEB, async k => {
  await both(k); const was = await read(k); await form(k, HE, S1, '收款账户 A'); await press(k, '确认打款'); await rest(k, 200); let v = await read(k); eq([v.he, v.slips, v.wait, v.left].join(), ['done,' + S1, was.slips, true, 1].join(), '另一个账户'); await lin(k); await form(k, LIN, 'SIM-OK-2803'); await press(k, '确认打款'); await rest(k, 200); eq(await js(k, () => Payout.all().find(r => r.n === '林晓雨').st), 'done', '新流水');
  await js(k, () => Page.sample.set('b')); await rest(k, 250); await js(k, () => Adm.set('fin')); await form(k, HE, S2); await press(k, '确认打款'); await rest(k, 200); eq((await read(k)).he, 'done,' + S2, '另一个品牌');
});
test('二十轮02 都查过以后用其中一条确认：要先核对另一条；办完另一条就放开，不会一直占着', WEB, async k => {
  const was = await both(k); await check(k); await check(k); await form(k, NY, S1); await has(k, '上次提交过流水号 ' + S2, '写着另一条'); await press(k, '确认打款'); await has(k, '请先核对银行流水，再勾选', '没核对另一条'); eq((await read(k)).ny, 'p,', '没勾选'); await tick(k).check(); await press(k, '确认打款'); await rest(k, 200); let v = await read(k); eq([v.ny, v.bal, v.slips, v.left, no(v, '确认打款')].join(), ['done,' + S1, was.bal, '', 0, 1].join(), '办完');
  await form(k, HE, S1); await has(k, '这个流水号用过了', '用过的'); await press(k, '知道了'); await form(k, HE, S2); await press(k, '确认打款'); await rest(k, 200); eq((await read(k)).he, 'done,' + S2, '核对过没有转出的');
});
test('二十轮02 都查过以后退回：两条写在一起核对，只勾选一次，只退一次，两条都放开', WEB, async k => {
  const was = await both(k); await check(k); await check(k); await press(k, '没转成功').catch(() => {}); if (!await tick(k).count()) { await toPay(k); await press(k, '没转成功'); } for (const s of ['以前提交过 2 个流水号', S1, S2, '这 2 笔都没有转出']) await has(k, s, '退回框'); eq(await tick(k).count(), 1, '勾选框'); await tick(k).check(); await press(k, '退回零钱'); await rest(k, 200); const v = await read(k); eq([v.ny, v.bal - was.bal, v.slips, v.left].join(), 'back,,50000,,0', '退回'); await form(k, HE, S2); await press(k, '确认打款'); await rest(k, 200); eq((await read(k)).he, 'done,' + S2, '放开以后');
});
test('二十轮02 一个窗口打款、一个窗口退回，都关了：不管先查哪个，流水都还占着', WEB, async k => {
  const was = await both(k, [S1, '退回']); await stop(k, S1, '查之前'); for (let i = 0; i < 2; i++) { await toPay(k); if (await btn(k, '按单号查结果').count()) { await press(k, '按单号查结果'); await calm(k); await k.p.reload(); await k.wait(120); } } const v = await read(k); eq([v.ny, v.bal, v.wait, v.slips, v.left].join(), ['p,', was.bal, false, S1, 0].join(), '都查过'); await stop(k, S1, '查过以后');
});
test('二十轮02 一个窗口关了、一个窗口刷新：刷新的不会自己办完，两条都要查', WEB, async k => {
  const was = await begin(k), a = await tab(k), b = await tab(k); await form(a, NY, S1); await form(b, NY, S2); await hold(k); for (const w of [a, b]) { await front(w); await btn(w, '确认打款').click(); await rest(w); } await a.p.close(); await b.p.reload(); await rest(b, 150); await let_(k); await rest(b, 700); let v = await read(b); eq([v.ny, v.bal, v.wait, no(v, '确认打款')].join(), ['p,', was.bal, true, 0].join(), '没有自己办'); for (let i = 0; i < 2; i++) { await toPay(b); if (await btn(b, '按单号查结果').count()) { await press(b, '按单号查结果'); await rest(b, 400); } } v = await read(b); ok(v.slips.includes(S1), '关掉的那一条没留着：' + v.slips); eq([v.ny, v.left].join(), 'p,,0', '查完');
});
test('二十轮02 对照：只有一条没核清的，不多说、不多勾，原来的流水号直接确认', WEB, async k => {
  const was = await both(k, [S1]); await toPay(k); ok(!await k.has('条付款流水没核清'), '只有一条也说了'); await check(k); ok(!await k.has('条付款流水没核清'), '查过以后也说了'); await stop(k, S1, '查过以后'); await toPay(k); await press(k, '已经转好，确认打款'); eq(await tick(k).count(), 0, '多了勾选'); await press(k, '确认打款'); await rest(k, 200); const v = await read(k); eq([v.ny, v.bal, v.slips].join(), ['done,' + S1, was.bal, ''].join(), '办完');
});

/* ---------- 03 正常办成不留待查 ---------- */
for (const [x, n, st] of [['确认打款', HE, 'he'], ['退回零钱', NY, 'ny'], ['审核通过', LIN, ''], ['确认驳回', LIN, '']]) test('二十轮03 旁边开着别的后台页面，正常「' + x + '」：只有一条成功日志，没有待查（页面忙）', WEB, async k => {
  await begin(k); const a = await tab(k, null, LATE), t = await tab(k); await t.open(A + 'AdmTrades.html?clean=1'); const was = await read(k); if (x === '确认打款') await form(a, n, 'SIM-A'); else if (x === '退回零钱') { await toPay(a); await press(a, '没转成功'); } else { await a.open(W); await pick(a, n); if (x === '确认驳回') await press(a, '驳回'); }
  await btn(a, x).click(); await rest(a, 700); const v = await read(a); eq([v.logs.length - was.logs.length, no(v, '提现结果待查'), v.wait, v.left].join(), '1,0,false,0', '日志'); if (st) eq(v[st], x === '确认打款' ? 'done,SIM-A' : 'back,', '单子'); for (const w of [k, a, t]) { await w.p.reload(); await w.wait(100); } eq(all(await read(k)), all(v), '都刷新以后');
});
test('二十轮03 旁边开着别的后台页面，重复的流水号、没有点确认：都不留待查', WEB, async k => {
  await begin(k); await lin(k); const a = await tab(k, null, LATE), b = await tab(k, null, MISS); await form(b, NY, 'SIM-A'); await form(a, HE, 'SIM-A'); await btn(a, '确认打款').click(); await rest(a, 600); const was = await read(a); await front(b); await btn(b, '确认打款').click(); await rest(b, 600); await has(b, '这个流水号用过了', '说明'); await form(a, LIN, 'SIM-Z'); await a.p.close(); await rest(k, 200); const v = await read(k); eq(all(v), all(was), '动了'); eq([v.ny, v.he, no(v, '提现结果待查'), v.left].join(), 'p,,done,SIM-A,0,0', '单子');
});
