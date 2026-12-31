// 第十四轮复审：提现的几个窗口同时处理、重复流水和结果不明、日志和待办数量
const { test, eq, ok, APP, WEB } = require('../test.js');
const { tab, DLG, js, front, DEAF, TWO, press, say, has } = require('../topup-kit.js');
const W = 'admin/AdmWithdraw.html', NY = '宁远', HE = '何建军';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).click(); await k.wait(30); };
const part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(30); }, slot = (k, t) => k.p.getByLabel(t, { exact: true }).first();
const demo = async (k, ...a) => { await k.tap('演示'); for (const t of a) await k.tap(t); await k.tap('收起'); };
/* 直接读存下来的：每张单、余额、账单、日志 */
const read = k => js(k, () => { Page.store.load(); const o = {}; Payout.all().forEach(r => { o[r.n] = o[r.n] || r; }); const m = Payout.req(); return { o, bal: Acct.bal(), bill: Acct.bills().filter(b => b.id === m.id).map(b => b.st).join(), id: m.id, logs: Adm.logs().map(r => r.c) }; });
const st = (v, n) => v.o[n].st, acts = (v, n) => v.logs.filter(l => l[3] === v.o[n].id && Object.values(LOG).includes(l[2])).map(l => l[2]); // 只数真的改了单子的四种；待查、核对、查看另外记，在第十五轮的用例里查
/* 同一刻点下去 */
const burst = async (...l) => { const at = Date.now() + 260, r = await Promise.all(l.map(b => b.evaluate((el, t) => new Promise(done => setTimeout(() => { const on = el.isConnected && !el.disabled; if (on) el.click(); done(on); }, Math.max(0, t - Date.now()))), at))); ok(r.every(Boolean), '有的按钮没点到'); };
/* 停在最后一下之前，返回要点的按钮 */
const bill = async (k, no, from) => { if (from) await slot(k, '从哪个账户打款').selectOption(from); await slot(k, '付款流水号').fill(no); await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); };
const GO = {
  通过: async (k, n) => { await k.open(W); await pick(k, n); return btn(k, '审核通过'); },
  驳回: async (k, n) => { await k.open(W); await pick(k, n); await press(k, '驳回'); return btn(k, '确认驳回'); },
  打款: async (k, n, no = 'SIM-ONE', from) => { await k.open(W); await part(k, '待打款'); await pick(k, n); await bill(k, no, from); return btn(k, '确认打款'); },
  退回: async (k, n) => { await k.open(W); await part(k, '待打款'); await pick(k, n); await press(k, '没转成功'); return btn(k, '退回零钱'); }
};
const TO = { 通过: 'p', 驳回: 'rej', 打款: 'done', 退回: 'back' }, LOG = { 通过: '通过提现', 驳回: '驳回提现', 打款: '确认打款', 退回: '退回提现' }, YES = { 通过: '已通过：', 驳回: '已驳回：', 打款: '已打款：', 退回: '已退回：' }, NAME = { p: '待打款', rej: '已驳回', done: '已打款', back: '已退回零钱' };
/* 财务主管，宁远那张先走到待打款 */
const begin = async (k, pay) => { await k.as('fin'); await k.open(W); if (pay) { await (await GO.通过(k, NY)).click(); await k.wait(100); } return read(k); };
const settle = async (...l) => { for (const t of l) await t.wait(140); }, won = async (k, a) => (await k.text()).includes(YES[a]);

/* ---------- 01 不同的单同时处理 ---------- */
for (const [how, init] of TWO) for (const [x, y, who] of [['打款', '打款', HE], ['通过', '通过', '林晓雨'], ['打款', '驳回', '林晓雨'], ['退回', '打款', HE]]) test('十四轮01 同一刻处理两张不同的单（宁远' + x + '，' + who + y + '）：两张都留下，各记一次（' + how + '）', WEB, async k => {
  const pay = x === '打款' || x === '退回', was = await begin(k, pay), a = await tab(k, null, init), b = await tab(k, null, init), A = await GO[x](a, NY), B = await GO[y](b, who, 'SIM-TWO'); await burst(A, B); await settle(a, b); ok(await won(a, x) && await won(b, y), '有一边没说办成了');
  await a.p.reload(); await a.wait(100); const v = await read(a); eq([st(v, NY), st(v, who)].join(), [TO[x], TO[y]].join(), '状态'); if (x === '打款' && y === '打款') eq([v.o[NY].slip, v.o[who].slip].join(), 'SIM-ONE,SIM-TWO', '流水号'); eq(v.bal - was.bal, x === '退回' ? 50000 : 0, '零钱'); eq(acts(v, NY).join(), [LOG[x]].concat(pay ? ['通过提现'] : []).join(), '宁远的日志'); eq(acts(v, who).join(), LOG[y], who + '的日志');
});

/* ---------- 01 同一张单冲突 ---------- */
for (const [x, y] of [['通过', '驳回'], ['打款', '打款'], ['打款', '退回'], ['退回', '退回'], ['驳回', '驳回'], ['通过', '通过']]) for (const [how, init] of TWO) test('十四轮01 同一刻处理同一张单（' + x + '和' + y + '）：只有一边办成，另一边看到现在的结果；零钱、账单、日志都只算一次（' + how + '）', WEB, async k => {
  const pay = x === '打款' || x === '退回', was = await begin(k, pay), a = await tab(k, null, init), b = await tab(k, null, init), A = await GO[x](a, NY, 'SIM-A'), B = await GO[y](b, NY, 'SIM-B'); await burst(A, B); await settle(a, b);
  const v = await read(a), s = st(v, NY), L = [[a, x], [b, y]], w = []; for (const t of L) w.push(await won(...t)); eq(w.filter(Boolean).length, 1, '说办成了的窗口'); const i = w.indexOf(true), win = L[i], lose = L[1 - i][0]; eq(s, TO[win[1]], '状态'); await has(lose, '这张单已经变了', '没成的那边'); await has(lose, NAME[s], '现在的状态'); await has(lose, v.id, '单号'); await has(lose, '陈立', '处理人'); ok(!/已通知用户|已完成，并通知/.test(await lose.text()), '没成的那边说了办成'); eq(await lose.p.locator(DLG).getByRole('button', { name: /^(确认打款|退回零钱|确认驳回)$/ }).count(), 0, '还能再点');
  if (s === 'done') { eq(v.o[NY].slip, i ? 'SIM-B' : 'SIM-A', '流水号'); await has(lose, v.o[NY].slip, '看到的流水号'); } eq(v.bal - was.bal, ['rej', 'back'].includes(s) ? 50000 : 0, '零钱'); eq(acts(v, NY).length, pay ? 2 : 1, '日志条数'); eq(v.bill, { p: '待打款', rej: '已驳回，已退回', done: '已到账', back: '已退回零钱' }[s], '账单');
  await front(lose); await press(lose, '重新核对'); ok((await lose.text()).includes(v.id), '没有带到这张单'); const u = await tab(k, APP); await u.open('app/WithdrawDone.html?clean=1'); ok(await u.has({ p: '审核通过', rej: '没有通过', done: '已转出', back: '没有转成功' }[s]) || s === 'p' || s === 'rej', 'App 没跟着变'); eq((await read(u)).bal, v.bal, 'App 余额');
});
test('十四轮01 三个窗口同一刻打款、退回、退回：只有一边办成；再点一次也不会重复退', WEB, async k => {
  const was = await begin(k, 1), T = await Promise.all([0, 1, 2].map(() => tab(k, null, DEAF))), D = ['打款', '退回', '退回'], B = []; for (const [i, t] of T.entries()) B.push(await GO[D[i]](t, NY)); await burst(...B); await settle(...T); const v = await read(k), w = []; for (const [i, t] of T.entries()) w.push(await won(t, D[i])); eq(w.filter(Boolean).length, 1, '办成的窗口'); eq(v.bal - was.bal, st(v, NY) === 'back' ? 50000 : 0, '零钱'); eq(acts(v, NY).length, 2, '日志');
});

/* ---------- 01 排队的时候 ---------- */
/* 占住队伍，过一会儿放开 */
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off()), still = k => k.p.waitForTimeout(80); // wait 会等到排队结束，排着的时候用 still
test('十四轮01 排队时按钮写着处理中，再点、按 Esc、点取消都不算；轮到以后只办一次', WEB, async k => {
  await begin(k, 1); const a = await tab(k), B = await GO.打款(a, NY); await hold(k); await front(a); await B.click(); await still(a); const b = a.p.locator(DLG).getByRole('button', { name: '处理中…' }); ok(await b.isDisabled(), '还能点'); await b.click({ force: true }).catch(() => {}); await a.p.keyboard.press('Escape'); await still(a); eq(await a.p.locator(DLG).count(), 1, '弹窗关掉了'); ok(await a.p.locator(DLG).getByRole('button', { name: '取消' }).isDisabled(), '还能取消'); ok(!(await won(a, '打款')) && !(await a.has('已完成，并通知')), '没轮到就说办成'); eq(st(await read(k), NY), 'p', '没轮到就写了');
  await let_(k); await a.wait(150); ok(await won(a, '打款'), '轮到了没办成'); const v = await read(k); eq(st(v, NY), 'done', '状态'); eq(acts(v, NY).length, 2, '日志');
});
for (const [name, go, want] of [['换成了客服', k => js(k, () => Adm.set('cs')), '没有这项权限'], ['别处已经退回', k => js(k, () => { const l = Payout.req(); Page.store.load(); Acct.S.set('wd', { ...l, st: 'back', by: '许静' }); Acct.move(l.fen); }), '这张单已经变了'], ['换了示例品牌', k => js(k, () => Page.sample.set('b')), null]]) test('十四轮01 排队时' + name + '：轮到以后重新核对，不打款（没收到通知）', WEB, async k => {
  await begin(k, 1); const a = await tab(k, null, DEAF), B = await GO.打款(a, NY); await hold(k); await front(a); await B.click(); await still(a); await go(k); const was = await read(k); await let_(k); await a.wait(200); if (want) await has(a, want, '说明'); ok(!(await a.has('已完成，并通知')), '说了办成'); const v = await read(k); eq(JSON.stringify([v.o, v.bal, v.logs]), JSON.stringify([was.o, was.bal, was.logs]), '数据变了'); if (!want) { await js(k, () => Page.sample.set('')); await k.wait(150); eq(st(await read(k), NY), 'p', '甲的单子变了'); }
});
test('十四轮01 存不进去：单子、零钱、日志一样都不变，也不说办成；填的流水号还在，好了以后能接着办', WEB, async k => {
  const was = await begin(k, 1), B = await GO.打款(k, NY, 'SIM-KEEP'); await js(k, () => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = function (a, b) { if (this === localStorage) throw new DOMException('满了', 'QuotaExceededError'); return window.real.call(this, a, b); }; }); await B.click(); await k.wait(120); await has(k, '没有', '说明'); ok(!(await won(k, '打款')), '说了办成'); await js(k, () => { Storage.prototype.setItem = window.real; }); const v = await read(k); eq(JSON.stringify([v.o, v.bal, v.logs]), JSON.stringify([was.o, was.bal, was.logs]), '变了'); await press(k, '知道了'); eq(await slot(k, '付款流水号').inputValue(), 'SIM-KEEP', '流水号没了'); await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(80); eq(st(await read(k), NY), 'done', '接着办');
});
test('十四轮01 点完确认马上刷新：重开后按单号核对，只记一次，不能再确认；隔久了或换了人就不自动办，只提醒去查', WEB, async k => {
  await begin(k, 1); await (await GO.打款(k, NY, 'SIM-FAST')).click(); await k.p.reload(); await k.p.locator('.adm-q button').first().waitFor(); let v = await read(k); eq([st(v, NY), v.o[NY].slip].join(), 'done,SIM-FAST', '刷新后'); eq(acts(v, NY).length, 2, '日志'); await k.p.reload(); await k.wait(120); eq(acts(await read(k), NY).length, 2, '再刷新又记了'); await part(k, '已结束'); await pick(k, NY); eq(await btn(k, '已经转好，确认打款').count(), 0, '还能确认');
  for (const o of [{ who: 'fin', sent: 1 }, { who: 'acc' }]) { await js(k, ({ o, id }) => { sessionStorage.clear(); Adm.set('fin'); Page.sample.of(Page.mem).set('wdask', { [id]: { from: 'p', to: 'done', o: { slip: 'SIM-OLD', from: '打款账户 B' }, sent: Date.now(), ...o } }); }, { o, id: v.o[HE].id }); await k.p.reload(); await k.wait(150); eq(st(await read(k), HE), 'p', '自动办了'); ok(await k.has('还不知道办成没有'), '没有提醒'); }
});
test('十四轮01 没有排队功能的浏览器：提示只用一个窗口，单窗口照常能办', WEB, async k => {
  const a = await tab(k, null, () => Object.defineProperty(navigator, 'locks', { value: undefined })); await a.as('fin'); const B = await GO.通过(a, NY); ok(await a.has('请只在一个窗口里处理提现'), '没有提示'); await B.click(); await a.wait(500); eq(st(await read(a), NY), 'p', '没办成');
});
test('十四轮01 用户在两个窗口同一刻提现：只提一笔，零钱只扣一次；不影响后台同时处理别人的单', WEB, async k => {
  await k.as('fin'); await k.open(W); await js(k, () => Payout.set({ st: 'done' })); const was = await read(k), T = [await tab(k, WEB, DEAF), await tab(k, WEB, DEAF)], a = await tab(k, null, DEAF); for (const t of T) { await t.open('web/WebWallet.html'); await t.tap('提现', { in: '.ww-bal' }); if (await btn(t, '再提一笔').count()) await press(t, '再提一笔'); await slot(t, '提现金额（元）').fill('100'); await press(t, '下一步'); await press(t, '确认，输支付密码'); await t.p.locator('.k-pin input').first().fill('123456'); await t.wait(40); }
  const B = await GO.通过(a, '林晓雨'); await burst(...T.map(t => btn(t, '提现')), B); await settle(...T, a); const v = await read(k); eq(v.bal - was.bal, -10000, '零钱'); eq(await js(k, () => Payout.mine().length), 2, '几笔'); eq([st(v, NY), st(v, '林晓雨')].join(), 'a,p', '状态');
});

/* ---------- 02 流水号 ---------- */
const DUP = '这个流水号用过了';
for (const no of ['SIM-ONE', ' sim-one ', 'ＳＩＭ-ＯＮＥ']) test('十四轮02 流水号已经用在另一张单上（填「' + no + '」）：第二张不动，写明原单；换成对的流水号就能办', WEB, async k => {
  await begin(k, 1); await (await GO.打款(k, NY)).click(); await k.wait(80); const was = await read(k); await part(k, '待打款'); await pick(k, HE); await bill(k, no); for (const s of [DUP, was.id, NY, '打款账户 B', '没有改动', '核对原单', '不要再转一次']) await has(k, s, '重复'); eq(await btn(k, '确认打款').count(), 0, '还能确认'); let v = await read(k); eq(JSON.stringify([v.o, v.bal, v.logs]), JSON.stringify([was.o, was.bal, was.logs]), '第二张动了');
  await press(k, '看原单'); ok((await k.text()).includes(was.id) && await k.has('处理结果'), '没有到原单'); await part(k, '待打款'); await pick(k, HE); eq(await slot(k, '付款流水号').inputValue(), no, '填的没了'); await slot(k, '付款流水号').fill('SIM-TWO'); await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(80); v = await read(k); eq([st(v, HE), v.o[HE].slip].join(), 'done,SIM-TWO', '换了以后'); // 第十六轮起换了流水号要重新上传回单
});
test('十四轮02 示例里早就打过款的流水号也算用过', WEB, async k => { await k.as('fin'); await k.open(W); await part(k, '待打款'); await pick(k, HE); await bill(k, '000012270021'); await has(k, DUP, '重复'); await has(k, '苏念', '原单'); eq(st(await read(k), HE), 'p', '动了'); });
for (const [how, init] of TWO) test('十四轮02 两张不同的单同一刻用同一个流水号：只有一张办成，另一张不动、看到原单（' + how + '）', WEB, async k => {
  await begin(k, 1); const a = await tab(k, null, init), b = await tab(k, null, init), A = await GO.打款(a, NY), B = await GO.打款(b, HE, 'sim-one'); await burst(A, B); await settle(a, b); const v = await read(k), s = [st(v, NY), st(v, HE)]; eq(s.slice().sort().join(), 'done,p', '状态'); const i = s.indexOf('done'), lose = [a, b][1 - i], win = [a, b][i], n = [NY, HE]; ok(await won(win, '打款'), '办成的那边'); ok(!(await won(lose, '打款')) && !(await lose.has('已完成，并通知')), '没成的说了办成'); await has(lose, DUP, '没成的那边'); await has(lose, v.o[n[i]].id, '原单号'); eq(v.o[n[1 - i]].slip || '', '', '记了流水号'); eq(v.logs.filter(l => l[2] === '确认打款').length, 1, '日志');
});
test('十四轮02 别的打款账户、别的品牌用同样的流水号不拦', WEB, async k => {
  await begin(k, 1); await (await GO.打款(k, NY)).click(); await k.wait(80); await (await GO.打款(k, HE, 'SIM-ONE', '收款账户 A')).click(); await k.wait(80); let v = await read(k); eq([st(v, HE), v.o[HE].from].join(), 'done,收款账户 A', '别的账户'); await js(k, () => Page.sample.set('b')); await k.wait(150); await (await GO.打款(k, HE)).click(); await k.wait(80); v = await read(k); eq([st(v, HE), v.o[HE].slip].join(), 'done,SIM-ONE', '别的品牌'); eq(acts(v, HE).length, 1, '乙的日志');
});

/* ---------- 02 结果不明 ---------- */
const UNK = '还不知道有没有办成', gone = async (k, m) => { for (const t of ['已经转好，确认打款', '没转成功', '审核通过', '驳回']) eq(await btn(k, t).count(), 0, m + '，还能点「' + t + '」'); };
for (const [name, opt, back] of [['其实已经记上', '已经记上，结果没传回来', 0], ['其实没有记上', '没有记上，结果没传回来', 0], ['没有记上，刷新以后再查', '没有记上，结果没传回来', 1]]) test('十四轮02 打款后没收到结果，' + name + '：先按单号查，不当成失败，不退零钱，也不能直接再办', WEB, async k => {
  const was = await begin(k, 1), late = opt.startsWith('已经'), B = await GO.打款(k, NY, 'SIM-U'); await js(k, o => { Page.now.setState({ net: o }); }, late ? 'late' : 'lost'); await k.wait(20); await B.click(); await k.wait(120); for (const s of [UNK, was.id, '不能当成失败', '不要再转账', '也不要退回']) await has(k, s, '说明'); ok(!(await won(k, '打款')) && !(await k.has('没有生效')), '说成了成功或失败'); await press(k, '稍后再查'); await gone(k, '没查之前'); let v = await read(k); eq([st(v, NY), v.bal - was.bal].join(), (late ? 'done' : 'p') + ',0', '实际'); if (back) { await k.p.reload(); await k.wait(120); await part(k, '待打款'); await pick(k, NY); await gone(k, '刷新后'); }
  await press(k, '按单号查结果'); if (late) { ok(await k.has('查到了：「确认打款」已经记上') && await k.has('SIM-U'), '没查到'); await gone(k, '查到以后'); } else { ok(await k.has('系统里还没有记上「确认打款」') && await k.has('不要再转一次'), '没说清楚'); eq(await slot(k, '付款流水号').inputValue(), 'SIM-U', '流水号没了'); await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(80); ok(await won(k, '打款'), '查清以后办不了'); }
  v = await read(k); eq([st(v, NY), v.o[NY].slip, v.bal - was.bal].join(), 'done,SIM-U,0', '最后'); eq(acts(v, NY).length, 2, '日志'); await k.p.reload(); await k.wait(120); ok(!(await k.has('还不知道办成没有')), '查清了还在提醒');
});
test('十四轮02 退回、驳回、通过没收到结果也先查；零钱只退一次', WEB, async k => {
  const was = await begin(k, 1); await GO.退回(k, NY); await js(k, () => Page.now.setState({ net: 'late' })); await k.wait(20); await press(k, '退回零钱'); await k.wait(80); await has(k, UNK, '退回'); await press(k, '按单号查结果'); ok(await k.has('查到了：「退回提现」已经记上'), '退回没查到'); let v = await read(k); eq([st(v, NY), v.bal - was.bal].join(), 'back,50000', '退回');
  await GO.驳回(k, '林晓雨'); await js(k, () => Page.now.setState({ net: 'lost' })); await k.wait(20); await press(k, '确认驳回'); await k.wait(80); await press(k, '按单号查结果'); ok(await k.has('系统里还没有记上「驳回提现」'), '驳回'); await press(k, '审核通过'); await k.wait(80); v = await read(k); eq(st(v, '林晓雨'), 'p', '查清后换成通过'); eq(v.bal - was.bal, 50000, '又退了');
});
/* 第十五轮拆成两个：已经待查的单，别的窗口不能再退；退回早就办完、打款的结果才晚到的，查出来仍是原单已退回 */
test('十四轮02 已经待查以后，别的窗口再退回：拦住，零钱不动，查完再办', WEB, async k => {
  const was = await begin(k, 1), b = await tab(k, null, DEAF), B = await GO.退回(b, NY); await front(k); await GO.打款(k, NY, 'SIM-U'); await js(k, () => Page.now.setState({ net: 'lost' })); await k.wait(20); await press(k, '确认打款'); await k.wait(80); await press(k, '稍后再查'); await front(b); await B.click(); await b.wait(100); await has(b, UNK, '退回的窗口'); await has(b, was.id, '单号'); let v = await read(k); eq([st(v, NY), v.bal - was.bal, acts(v, NY).join()].join(), 'p,0,通过提现', '被退了');
  await front(k); await press(k, '按单号查结果'); ok(await k.has('系统里还没有记上「确认打款」'), '查询'); v = await read(k); eq([st(v, NY), v.bal - was.bal].join(), 'p,0', '查完');
});
test('十四轮02 退回早就办完，打款的结果才晚到：查出来是原单已退回，不再打款', WEB, async k => {
  const was = await begin(k, 1), a = await tab(k, null, DEAF), A = await GO.打款(a, NY, 'SIM-U'); await js(a, () => { clearTimeout(Page.now.tm); Page.now.setState({ net: 'lost' }); }); await a.wait(20); await front(k); await (await GO.退回(k, NY)).click(); await k.wait(100); await front(a); await A.click(); await a.wait(100); await has(a, UNK, '打款的窗口'); await press(a, '稍后再查'); await press(a, '按单号查结果'); await has(a, '这张单已经变了', '查询'); await has(a, '已退回零钱', '状态'); await has(a, was.id, '单号'); const v = await read(k); eq([st(v, NY), acts(v, NY).filter(x => x === '退回提现').length, acts(v, NY).includes('确认打款'), v.bal - was.bal, v.bill].join(), 'back,1,false,50000,已退回零钱', '结果');
});

/* ---------- 03 日志 ---------- */
test('十四轮03 看卡号、看收款码、通过、驳回、打款、退回都有日志：单号、谁、结果、时间都对，按单号能查到；不写完整卡号、流水和补充说明', WEB, async k => {
  await k.as('fin'); await k.open(W); await pick(k, NY); await press(k, '显示完整卡号'); await k.wait(60); ok(await k.has('0000 0000 0000 6021'), '没显示'); eq((await read(k)).logs.length, 1, '看一次记一条'); await press(k, '隐藏'); await press(k, '显示完整卡号'); await k.wait(60); eq((await read(k)).logs.length, 2, '再看一次再记一条');
  await press(k, '审核通过'); await k.wait(80); await part(k, '待打款'); await pick(k, NY); await bill(k, 'SIM-99887766'); await press(k, '确认打款'); await k.wait(80); await part(k, '待审核'); await pick(k, '周建'); await press(k, '查看收款码'); await k.wait(200); await pick(k, '林晓雨'); await press(k, '驳回'); await slot(k, '补充说明（用户能看到）').fill('卡号 6222000011112222 不对'); await slot(k, '内部备注（只留在后台）').fill('内部说明'); await press(k, '确认驳回'); await k.wait(80); await part(k, '待打款'); await pick(k, HE); await press(k, '没转成功'); await press(k, '退回零钱'); await k.wait(80);
  const v = await read(k), id = n => v.o[n].id, L = v.logs.slice().reverse(); eq(L.map(l => l[2] + l[3]).join(), ['查看完整卡号' + id(NY), '查看完整卡号' + id(NY), '通过提现' + id(NY), '确认打款' + id(NY), '查看收款码' + id('周建'), '查看收款码' + id('周建'), '驳回提现' + id('林晓雨'), '退回提现' + id(HE)].join(), '日志'); ok(L.every(l => l[1] === '陈立' && /^12-28 \d\d:\d\d:\d\d$/.test(l[0])), '谁、时间'); eq(L.map(l => l[0]).slice().sort().join(), L.map(l => l[0]).join(), '时间顺序'); ok(L[2][4].includes('待审核 → 待打款') && L[3][4].includes('流水号尾号 7766') && L[3][4].includes('打款账户 B') && L[6][4].includes('钱退回零钱') && L[7][4].includes('卡号错误'), '内容：' + L.map(l => l[4]).join(' / ')); for (const i of [2, 3, 6, 7]) ok(L[i][4].endsWith('结果：成功'), '结果'); for (const i of [0, 1, 5]) ok(L[i][4].endsWith('结果：已查看'), '查看'); ok(L[4][4].endsWith('结果：已申请，等图片显示'), '申请');
  const t = JSON.stringify(L); for (const s of ['SIM-99887766', '99887766', '0000 0000 0000', '6222000011112222', '内部说明', 'qr-receive']) ok(!t.includes(s), '日志里有 ' + s); eq(v.o[NY].when, L[3][0].slice(0, 11), '单子上的处理时间'); await k.open('admin/AdmLogs.html'); await k.p.locator('main input').first().fill(id(NY)); await k.wait(60); const s = await k.text(); for (const x of ['查看完整卡号', '通过提现', '确认打款']) ok(s.includes(x), '日志页没有 ' + x); ok(!s.includes(id(HE)), '没有按单号筛');
});
test('十四轮03 没办成的不记成功：重复流水、单子变了、没有权限', WEB, async k => {
  await begin(k, 1); await (await GO.打款(k, NY)).click(); await k.wait(80); const n = (await read(k)).logs.length; const b = await tab(k, null, DEAF), B = await GO.退回(b, HE), a = await tab(k, null, DEAF), A = await GO.打款(a, HE, 'SIM-TWO'); await part(k, '待打款'); await pick(k, HE); await bill(k, 'SIM-ONE'); await has(k, DUP, '重复'); eq((await read(k)).logs.length, n, '重复流水记了日志'); await js(k, () => Adm.set('cs')); await front(b); await B.click(); await b.wait(80); await has(b, '没有这项权限', '权限'); eq((await read(k)).logs.length, n, '没权限记了日志'); await js(k, () => Adm.set('fin')); await front(a); await A.click(); await a.wait(80); eq((await read(k)).logs.length, n + 1, '办成的'); await js(b, () => Page.now.closeAll()); await front(b);
  await js(b, () => Page.now.forceUpdate()); eq(st(await read(k), HE), 'done', '状态');
});
test('十四轮03 看卡号和收款码：先记上日志才显示；换成了客服、存不进去就不显示', WEB, async k => {
  await k.as('fin'); await k.open(W); const a = await tab(k, null, DEAF); await a.open(W); await pick(a, NY); await hold(k); await front(a); await btn(a, '显示完整卡号').click(); await still(a); ok(!(await a.has('0000 0000 0000 6021')), '没记就显示'); await let_(k); await a.wait(120); ok(await a.has('0000 0000 0000 6021') && await a.has('已记入操作日志'), '记了没显示'); await press(a, '隐藏'); await js(k, () => Adm.set('cs')); await front(a); await btn(a, '显示完整卡号').click().catch(() => {}); await a.wait(120); ok(!(await a.has('0000 0000 0000 6021')), '客服看到了'); await js(k, () => Adm.set('fin')); await a.p.reload(); await a.wait(100);
  await pick(a, '周建'); await js(a, () => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('满了', 'QuotaExceededError'); }; }); await btn(a, '查看收款码').click(); await a.wait(200); eq(await a.p.locator('.po-code img').count(), 0, '没记上也显示了收款码'); await js(a, () => { Storage.prototype.setItem = window.real; }); eq((await read(k)).logs.length, 1, '日志');
});

/* ---------- 03 数量 ---------- */
const menu = async k => +((await k.p.locator('.adm-links a', { hasText: '提现打款' }).innerText()).replace(/\D/g, '') || 0);
const count = async (k, a, p, m) => { await front(k); const at = k.p.url(); eq(await menu(k), a + p, m + '，菜单'); await k.p.goto(at.replace(/admin\/.*/, 'admin/AdmHome.html')); await k.wait(80); eq(await menu(k), a + p, m + '，概览的菜单'); eq(await k.p.evaluate(() => ['提现待审核', '提现待打款'].map(t => { const a = [...document.querySelectorAll('.adm-work a')].find(a => a.textContent.includes(t)); return a ? +a.querySelector('b').textContent : 0; }).join()), a + ',' + p, m + '，首页'); await k.p.goto(at.replace(/admin\/.*/, W)); await k.wait(80); const T = (await k.p.locator('.po-tabs').innerText()).replace(/\s+/g, ''); ok(T.startsWith('待审核（' + a + '）待打款（' + p + '）'), m + '，标签：' + T); eq(await k.p.locator('.adm-q button').count(), a, m + '，列表'); };
test('十四轮03 菜单、概览、标签、列表的数量是同一份：处理、刷新、换身份、换品牌、用户再提一笔都一致', WEB, async k => {
  await k.as('fin'); await k.open(W); await count(k, 6, 2, '开始'); await press(k, '审核通过').catch(() => {}); await (await GO.通过(k, NY)).click(); await k.wait(80); await count(k, 5, 3, '通过后'); await (await GO.打款(k, NY)).click(); await k.wait(80); await count(k, 5, 2, '打款后'); await (await GO.退回(k, HE)).click(); await k.wait(80); await count(k, 5, 1, '退回后'); await (await GO.驳回(k, '林晓雨')).click(); await k.wait(80); await count(k, 4, 1, '驳回后'); await js(k, () => Adm.set('cs')); await k.p.reload(); eq(await k.p.locator('.adm-links a', { hasText: '提现打款' }).locator('.adm-n, b, i').count(), 0, '客服看到了要财务办的数字'); eq(await k.p.locator('.adm-q button').count(), 4, '客服，列表'); await js(k, () => Adm.set('fin')); await k.p.reload();
  await js(k, () => Page.sample.set('b')); await k.wait(150); await count(k, 6, 2, '乙'); await js(k, () => Page.sample.set('')); await k.wait(150); await count(k, 4, 1, '回到甲'); await js(k, () => { Payout.create(10000, 'card'); }); await k.p.reload(); await count(k, 5, 1, '用户又提了一笔');
});
test('十四轮03 停在别的后台页，另一个窗口处理完，菜单和概览马上跟着变；全部处理完就不显示数字', WEB, async k => {
  await k.as('fin'); const h = await tab(k), m = await tab(k); await h.open('admin/AdmHome.html'); await m.open('admin/AdmLogs.html'); await (await GO.驳回(k, NY)).click(); await k.wait(120); for (const t of [h, m]) { await front(t); eq(await menu(t), 7, '没有跟着变'); } ok(/5提现待审核.*2提现待打款/.test((await h.text()).replace(/\s+/g, '')), '首页'); await js(k, () => { const q = {}; Payout.all().forEach(r => { if (!r.mine && ['a', 'p'].includes(r.st)) q[r.id] = { st: 'rej' }; }); Acct.S.set('wdq', q); }); await front(h); await h.wait(60); eq(await menu(h), 0, '处理完'); ok(!(await h.has('提现待审核')) && !(await h.has('提现待打款')), '办完了首页还在催');
});
test('十四轮03 零钱冻结、姓名不一致的单，绕过按钮也不能通过', WEB, async k => { await k.as('fin'); await k.open(W); const v = await js(k, async () => { const r = []; for (const n of ['高手张', '安然']) { const o = Payout.all().find(x => x.n === n); r.push((await Payout.act(o.id, 'a', 'p')).ok ? 1 : 0, Payout.find(o.id).st); } return r.join(); }); eq(v, '0,a,0,a', '通过了'); eq((await read(k)).logs.length, 0, '日志'); });
