// 第十五轮复审：待查的单所有窗口都要先核对、操作人归属、看收款码的申请和结果分开记
const { test, eq, ok, WEB, APP } = require('../test.js');
const { tab, DLG, js, front, DEAF, TWO, press, has } = require('../topup-kit.js');
const W = 'admin/AdmWithdraw.html', NY = '宁远', HE = '何建军', ZJ = '周建', UNK = '没收到', SLIP = 'SIM-CHECK-7788';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), slot = (k, t) => k.p.getByLabel(t, { exact: true }).first(), still = k => k.p.waitForTimeout(80);
const pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).click(); await k.wait(30); }, part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(30); };
const read = k => js(k, () => { Page.store.load(); const o = {}; Payout.all().forEach(r => { o[r.n] = o[r.n] || r; }); const m = Payout.req(); return { o, bal: Acct.bal(), bill: Acct.bills().filter(b => b.id === m.id).map(b => b.st).join(), id: m.id, n: Adm.payouts(), logs: Adm.logs().map(r => r.c) }; });
/* 某张单的日志，先发生的在前：「做了什么/谁/结果」 */
const DOES = ['通过提现', '驳回提现', '确认打款', '退回提现'], logs = (v, n) => v.logs.filter(l => l[3] === v.o[n].id).reverse(), acts = (v, n) => logs(v, n).filter(l => DOES.includes(l[2])).map(l => l[2] + '/' + l[1]).join(), ends = (v, n) => logs(v, n).filter(l => l[2] === '查看收款码').map(l => l[4].split('结果：')[1]).join('|');
const bill = async (k, no, from) => { if (from) await slot(k, '从哪个账户打款').selectOption(from); await slot(k, '付款流水号').fill(no); if (await btn(k, '上传付款回单').count()) await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); };
const GO = {
  通过: async (k, n) => { await k.open(W); await pick(k, n); return btn(k, '通过，转去打款'); },
  驳回: async (k, n) => { await k.open(W); await pick(k, n); await press(k, '驳回'); return btn(k, '确认驳回'); },
  打款: async (k, n, no = SLIP, from) => { await k.open(W); await part(k, '待打款'); await pick(k, n); await bill(k, no, from); return btn(k, '确认打款'); },
  退回: async (k, n) => { await k.open(W); await part(k, '待打款'); await pick(k, n); await press(k, '没转成功'); return btn(k, '退回零钱'); }
};
const LOG = { 通过: '通过提现', 驳回: '驳回提现', 打款: '确认打款', 退回: '退回提现' }, TO = { 通过: 'p', 驳回: 'rej', 打款: 'done', 退回: 'back' };
const begin = async (k, pay = 1) => { await k.as('fin'); await k.open(W); if (pay) { await (await GO.通过(k, NY)).click(); await k.wait(100); } return read(k); };
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off());
/* 这个窗口办一次，但没收到结果；net：lost 没有记上，late 记上了 */
const lose = async (k, how, n, net = 'lost', no) => { const B = await GO[how](k, n, no); await js(k, v => Page.now.setState({ net: v }), net); await k.wait(20); await B.click(); await k.wait(100); await has(k, UNK, '没说没收到结果'); };
const later = async k => { await press(k, '稍后再查'); }, demo = (k, o) => js(k, o => Page.now.setState(o), o).then(() => k.wait(30));
const NO = ['已经转好，确认打款', '没转成功', '通过，转去打款', '驳回', '确认打款', '退回零钱'], locked = async (k, id, m) => { ok(await k.has('按单号查结果') && await k.has(id), m + '：没要求先查'); for (const t of NO) eq(await btn(k, t).count(), 0, m + '，还能点「' + t + '」'); };
/* 单子、流水、余额、账单、数量都没动 */
const same = (v, was, m) => eq(JSON.stringify([v.o, v.bal, v.bill, v.n]), JSON.stringify([was.o, was.bal, was.bill, was.n]), m);

/* ---------- 01 待查的单，所有窗口都要先核对 ---------- */
for (const [how, init] of TWO) test('十五轮01 甲窗口待查，乙窗口新打开、从待打款直达、刷新都只能先查；单子、余额、账单、待办都不变（' + how + '）', WEB, async k => {
  const was = await begin(k), b = await tab(k, null, init); await b.open(W); await lose(k, '打款', NY); await later(k); await locked(k, was.id, '原窗口'); await front(b); await b.open('admin/AdmPayout.html'); await pick(b, NY); await locked(b, was.id, '直达页'); for (const s of ['陈立', SLIP, '打款账户 B', '提交时间', '不要再转账']) ok(await b.has(s), '乙看不到 ' + s); await b.p.reload(); await b.wait(100); await pick(b, NY); await locked(b, was.id, '刷新后'); ok((await b.p.locator('.adm-q').innerText()).includes('结果待查'), '列表没标');
  const v = await read(b); same(v, was, '动了'); eq(acts(v, NY), '通过提现/陈立', '办理日志'); const w = logs(v, NY).filter(l => l[2] === '提现结果待查'); eq(w.length, 1, '待查日志'); ok(w[0][1] === '陈立' && w[0][4].includes('尾号 7788') && !w[0][4].includes(SLIP), '待查日志内容');
});
test('十五轮01 关掉原窗口再开新窗口、换示例品牌再回来：还是要先查；另一个品牌的同一张单照常', WEB, async k => {
  const was = await begin(k), a = await tab(k); await lose(a, '打款', NY); await later(a); await a.p.close(); const b = await tab(k); await b.open('admin/AdmPayout.html'); await pick(b, NY); await locked(b, was.id, '重开'); await js(b, () => Page.sample.set('b')); await b.wait(150); ok(!(await b.has('按单号查结果')) && !(await b.has('办成没有')), '乙品牌也待查'); await (await GO.打款(b, HE)).click(); await b.wait(100); const o = await read(b); eq([o.o[HE].st, o.o[HE].slip].join(), 'done,' + SLIP, '乙品牌同一个流水号'); await js(b, () => Page.sample.set('')); await b.wait(150); await part(b, '待打款'); await pick(b, NY); await locked(b, was.id, '回到甲'); same(await read(b), was, '甲变了');
});
for (const [how, init] of TWO) for (const x of ['打款', '退回']) test('十五轮01 乙窗口先停在' + x + '确认框，甲窗口再进入待查：乙点不下去，只能先查（' + how + '）', WEB, async k => {
  const was = await begin(k), b = await tab(k, null, init), B = await GO[x](b, NY, 'SIM-B'); await front(k); await lose(k, '打款', NY); await later(k); await front(b); if (await B.count()) await B.click(); await b.wait(100); await has(b, '待查', '乙的说明').catch(() => has(b, UNK, '乙的说明')); await has(b, was.id, '单号'); eq(await b.p.locator(DLG).getByRole('button', { name: /^(确认打款|退回零钱)$/ }).count(), 0, '还能点'); const v = await read(b); same(v, was, '动了'); eq(acts(v, NY), '通过提现/陈立', '日志'); await press(b, '按单号查结果'); ok(await b.has('系统里还没有记上「确认打款」'), '乙不能查');
});
test('十五轮01 直接调用也拦：待查的单不能通过、驳回、打款、退回，也不能再点一次原来的确认', WEB, async k => {
  const was = await begin(k); await lose(k, '打款', NY); const r = await js(k, async ([id, no]) => { const l = []; for (const [to, o] of [['done', { slip: no, from: '打款账户 B' }], ['done', { slip: 'SIM-X', from: '收款账户 A', sure: true }], ['back', { sure: true }]]) l.push(Object.keys(await Payout.act(id, 'p', to, o)).join()); return l.join(); }, [was.id, SLIP]); eq(r, 'wait,wait,wait', '没拦'); same(await read(k), was, '动了');
  await k.p.reload(); await k.wait(150); await k.p.reload(); await k.wait(150); same(await read(k), was, '刷新后自动又办了一次');
});
test('十五轮01 待查的流水号不能记到别的单上，写明原单；别的账户、别的流水号照常', WEB, async k => {
  const was = await begin(k), b = await tab(k, null, DEAF); await b.open(W); await lose(k, '打款', NY); await later(k); await front(b); await part(b, '待打款'); await pick(b, HE); await bill(b, ' sim-check-7788 '); for (const s of ['这个流水号还在待查', was.id, NY, '打款账户 B', '陈立', '没有改动', '不要再转一次']) await has(b, s, '重复'); eq(await btn(b, '确认打款').count(), 0, '还能确认'); same(await read(b), was, '动了'); await press(b, '看原单'); await locked(b, was.id, '看原单');
  await (await GO.打款(b, HE, SLIP, '收款账户 A')).click(); await b.wait(100); let v = await read(b); eq([v.o[HE].st, v.o[HE].from].join(), 'done,收款账户 A', '别的账户'); await part(b, '待打款'); await pick(b, 'Ahmad'); await press(b, '查看收款码'); await b.wait(200); await bill(b, 'SIM-OTHER'); await press(b, '确认打款'); await b.wait(100); v = await read(b); eq(v.o['Ahmad Faiz'].st, 'done', '别的流水号'); eq(v.o[NY].st, 'p', '原单');
});
test('十五轮01 乙窗口已经停在同一流水号的确认框，甲窗口再待查：乙不能把它记到别的单', WEB, async k => {
  const was = await begin(k), b = await tab(k, null, DEAF), B = await GO.打款(b, HE); await front(k); await lose(k, '打款', NY); await later(k); await front(b); await B.click(); await b.wait(100); await has(b, '这个流水号还在待查', '乙'); await has(b, was.id, '原单'); same(await read(b), was, '动了');
});
test('十五轮01 查询：仍不明确就继续待查，所有窗口都一样；可以再查', WEB, async k => {
  const was = await begin(k), b = await tab(k); await b.open(W); await lose(k, '打款', NY); await later(k); for (let i = 0; i < 2; i++) { await demo(k, { chk: 'unsure' }); await press(k, '按单号查结果'); ok(await k.has('还是不能确定「确认打款」有没有记上'), '没说仍不明确'); await locked(k, was.id, '仍不明确'); } await front(b); await part(b, '待打款'); await pick(b, NY); await locked(b, was.id, '乙窗口'); let v = await read(b); same(v, was, '动了'); eq(logs(v, NY).filter(l => l[2] === '按单号核对提现' && l[4].endsWith('仍不明确，继续待查')).length, 2, '核对日志');
  await press(b, '按单号查结果'); ok(await b.has('系统里还没有记上「确认打款」'), '再查'); v = await read(b); same(v, was, '查了一下就变了');
});
test('十五轮01 查询：没有记上，不等于银行没转出。原流水号留着，用它确认不拦；所有窗口都有提醒', WEB, async k => {
  const was = await begin(k), b = await tab(k); await b.open(W); await lose(k, '打款', NY); await press(k, '按单号查结果'); for (const s of ['系统里还没有记上「确认打款」', '不等于银行没有转出', '不要再转一次', SLIP]) ok(await k.has(s), '没说 ' + s); await front(b); await part(b, '待打款'); await pick(b, NY); ok(await b.has('银行有没有转出还不知道') && await b.has('陈立'), '乙没有提醒'); eq(await slot(b, '付款流水号').inputValue(), SLIP, '乙没带出原流水号'); await pick(b, HE); await bill(b, SLIP); await has(b, was.id, '流水号被放出去了'); await press(b, '知道了');
  await pick(b, NY); await press(b, '已经转好，确认打款'); eq(await b.p.locator(DLG + ' .k-agree').count(), 0, '用原流水号还要勾选'); await press(b, '确认打款'); await b.wait(100); const v = await read(b); eq([v.o[NY].st, v.o[NY].slip, v.bal - was.bal, v.bill].join(), 'done,' + SLIP + ',0,已到账', '办完'); eq(acts(v, NY), '通过提现/陈立,确认打款/陈立', '日志'); eq(await js(b, () => Object.keys(Payout.holds()).length), 0, '待查没清');
});
for (const x of ['退回', '打款']) test('十五轮01 没有记上以后想' + (x === '退回' ? '退回' : '换一个流水号') + '：要先勾选核对过银行流水，不勾办不了', WEB, async k => {
  const was = await begin(k); await lose(k, '打款', NY); await press(k, '按单号查结果'); if (x === '退回') await press(k, '没转成功'); else await bill(k, 'SIM-NEW'); const go = x === '退回' ? '退回零钱' : '确认打款'; await press(k, go); await has(k, '请先核对银行流水，再勾选', '没拦'); await has(k, SLIP, '没写上次的流水号'); same(await read(k), was, '没勾就办了'); await k.p.locator(DLG + ' .k-agree input').click(); await k.wait(30); await press(k, go); await k.wait(100); const v = await read(k); eq([v.o[NY].st, v.bal - was.bal].join(), x === '退回' ? 'back,50000' : 'done,0', '勾了以后'); ok(logs(v, NY).pop()[4].includes('已核对上次那笔没有转出'), '日志没写核对过');
  const r = await js(k, id => { Payout.set({ st: 'p' }); Acct.S.set('wdwait', { [id]: { from: 'p', to: 'done', o: { slip: 'Z', from: '打款账户 B' }, who: 'fin', ok: 1 } }); return Payout.act(id, 'p', 'back').then(r => r.no || ''); }, was.id); ok(r.includes('先核对银行流水'), '绕过弹窗能退');
});
test('十五轮01 已经记上、只是结果没传回来：别的窗口也先查，查到只有一次成功', WEB, async k => {
  const was = await begin(k), b = await tab(k); await lose(k, '打款', NY, 'late'); await later(k); await front(b); await b.open(W); ok(await b.has('还不知道办成没有'), '没提醒'); await press(b, '去查'); await locked(b, was.id, '乙'); await press(b, '按单号查结果'); ok(await b.has('查到了：「确认打款」已经记上'), '没查到'); await front(k); await k.wait(60); ok(!(await k.has('按单号查结果')), '甲还在待查'); const v = await read(k); eq([v.o[NY].st, v.bal - was.bal, v.bill, acts(v, NY)].join(), 'done,0,已到账,通过提现/陈立,确认打款/陈立', '结果');
});
for (const [x, y] of [['通过', '驳回'], ['驳回', '通过']]) test('十五轮01 「' + x + '」没收到结果：别的窗口不能' + y + '，查清后按原单继续', WEB, async k => {
  const was = await begin(k, 0), b = await tab(k, null, DEAF), B = await GO[y](b, NY); await front(k); await lose(k, x, NY); await later(k); await front(b); await B.click(); await b.wait(100); await has(b, UNK, '乙'); same(await read(b), was, '动了'); await press(b, '按单号查结果'); ok(await b.has('系统里还没有记上「' + LOG[x] + '」'), '查询'); await (await GO[y](b, NY)).click(); await b.wait(100); eq((await read(b)).o[NY].st, TO[y], '查清后办不了');
});
for (const [how, init] of TWO) test('十五轮01 同一刻一边进入待查、一边退回：先到的算，不会既退了钱又被当成待打款（' + how + '）', WEB, async k => {
  const was = await begin(k), a = await tab(k, null, init), b = await tab(k, null, init), A = await GO.打款(a, NY), B = await GO.退回(b, NY); await js(a, () => Page.now.setState({ net: 'lost' })); await a.wait(20); const at = Date.now() + 260; await Promise.all([A, B].map(x => x.evaluate((el, t) => new Promise(r => setTimeout(() => { el.click(); r(); }, t - Date.now())), at))); await a.wait(200); await b.wait(200); const v = await read(a), s = v.o[NY].st; ok(['p', 'back'].includes(s), '状态 ' + s); eq(v.bal - was.bal, s === 'back' ? 50000 : 0, '零钱'); eq(acts(v, NY), '通过提现/陈立' + (s === 'back' ? ',退回提现/陈立' : ''), '日志'); if (s === 'p') await has(b, UNK, '乙'); await front(a); await has(a, UNK, '甲'); await press(a, '按单号查结果'); if (s === 'back') await has(a, '已退回零钱', '甲查到的'); else { ok(await a.has('系统里还没有记上'), '甲查到的'); }
});
test('十五轮01 待查时用户看到的不变：App 余额、进度还是待打款', WEB, async k => {
  const was = await begin(k); await lose(k, '打款', NY); const u = await tab(k, APP); await u.open('app/WithdrawDone.html?clean=1'); ok(!(await u.has('已退回零钱')) && !(await u.has('已转出')), 'App 进度变了'); eq((await read(u)).bal, was.bal, 'App 余额');
});

/* ---------- 02 操作人 ---------- */
for (const x of ['通过', '驳回', '打款', '退回']) for (const [how, init] of TWO) test('十五轮02 ' + x + '排队时换成另一个也有权限的人：停下，不记到后一个人名下；现在的人重新确认后才记（' + how + '）', WEB, async k => {
  const pay = x === '打款' || x === '退回', was = await begin(k, pay), a = await tab(k, null, init), B = await GO[x](a, NY); await hold(k); await front(a); await B.click(); await still(a); await js(k, () => Adm.set('acc')); await let_(k); await a.wait(150); for (const s of ['换了', '陈立', '许静', '没有改动', '重新确认']) await has(a, s, '说明'); let v = await read(a); same(v, was, '动了'); eq(v.logs.length, was.logs.length, '记了日志'); ok(!/已通知用户|并通知/.test(await a.text()), '说了办成');
  await press(a, '知道了'); await a.p.reload(); await a.wait(150); same(await read(a), was, '刷新后自动办了'); await (await GO[x](a, NY)).click(); await a.wait(100); v = await read(a); eq([v.o[NY].st, v.o[NY].by].join(), TO[x] + ',许静', '重新确认后'); eq(acts(v, NY), (pay ? '通过提现/陈立,' : '') + LOG[x] + '/许静', '日志');
});
test('十五轮02 换过去又换回同一个人：照常办完，记在本人名下', WEB, async k => {
  await begin(k); const a = await tab(k), B = await GO.打款(a, NY); await hold(k); await front(a); await B.click(); await still(a); await js(k, () => { Adm.set('acc'); Adm.set('fin'); }); await let_(k); await a.wait(150); const v = await read(a); eq([v.o[NY].st, acts(v, NY)].join(), 'done,通过提现/陈立,确认打款/陈立', '结果');
});
for (const [how, init] of TWO) test('十五轮02 确认框开着、还没点时换了人：不能接着确认，要重新打开（' + how + '）', WEB, async k => {
  const was = await begin(k), a = await tab(k, null, init), B = await GO.打款(a, NY); await js(k, () => Adm.set('acc')); await front(a); if (await B.count()) await B.click(); await a.wait(100); await has(a, '换了', '说明'); const v = await read(a); same(v, was, '动了'); eq(v.logs.length, was.logs.length, '日志');
});
for (const to of ['acc', 'cs']) test('十五轮02 看卡号、看收款码排队时换成' + (to === 'acc' ? '另一个财务' : '客服') + '：不显示，也不记', WEB, async k => {
  await begin(k, 0); const n = (await read(k)).logs.length, a = await tab(k, null, DEAF); await a.open(W); for (const [who, b, s] of [[NY, '显示完整卡号', '0000 0000 0000 6021'], [ZJ, '查看收款码', '渠道正确，图片清楚完整']]) { await js(k, () => Adm.set('fin')); await a.p.reload(); await a.wait(80); await pick(a, who); await hold(k); await front(a); await btn(a, b).click(); await still(a); await js(k, v => Adm.set(v), to); await let_(k); await a.wait(200); ok(!(await a.has(s)) && !(await a.p.locator('.po-code img').count()), b + ' 显示了'); await has(a, to === 'acc' ? '换了' : '没有这项权限', b); eq((await read(k)).logs.length, n, b + ' 记了日志'); }
});
test('十五轮02 看着收款资料时换成另一个财务：收起来，要自己重新看', WEB, async k => {
  await begin(k, 0); const a = await tab(k); await a.open(W); await pick(a, NY); await press(a, '显示完整卡号'); ok(await a.has('0000 0000 0000 6021'), '没显示'); await js(k, () => Adm.set('acc')); await a.wait(60); ok(!(await a.has('0000 0000 0000 6021')), '卡号还在'); await js(k, () => Adm.set('fin')); await a.wait(60); await pick(a, ZJ); await press(a, '查看收款码'); await a.wait(200); for (const l of await a.p.locator('.k-agree input').all()) await l.click(); await js(k, () => Adm.set('acc')); await a.wait(60); eq(await a.p.locator('.po-code img').count(), 0, '收款码还在'); await a.tap('通过，转去打款'); ok(await a.has('请先查看并核对收款码'), '用别人的核对通过了'); eq((await read(a)).o[ZJ].st, 'a', '状态');
});
test('十五轮02 排队时换了示例品牌：马上换回来也不会自动补办，只要求先查', WEB, async k => {
  const was = await begin(k), a = await tab(k), B = await GO.打款(a, NY); await hold(k); await front(a); await B.click(); await still(a); await js(k, () => Page.sample.set('b')); await let_(k); await a.wait(200); await js(k, () => Page.sample.set('')); await a.wait(200); await a.p.reload(); await a.wait(200); same(await read(a), was, '自动办了'); await part(a, '待打款'); await pick(a, NY); await locked(a, was.id, '换回来');
});
test('十五轮02 查结果时排队换了人：不算查过，请现在的人再查', WEB, async k => {
  const was = await begin(k), a = await tab(k, null, DEAF); await front(a); await lose(a, '打款', NY); await later(a); await hold(k); await front(a); await btn(a, '按单号查结果').click(); await still(a); await js(k, () => Adm.set('acc')); await let_(k); await a.wait(150); await has(a, '换了', '说明'); await press(a, '知道了'); await locked(a, was.id, '还在待查'); await press(a, '按单号查结果'); const l = logs(await read(a), NY).pop(); eq([l[2], l[1]].join(), '按单号核对提现,许静', '日志'); ok(l[4].includes('陈立提交'), '没写谁提交');
});

/* ---------- 03 看收款码：申请和结果分开 ---------- */
const QR = '**/qr-receive.svg', ASKED = '已申请，等图片显示', SEEN = '已查看', OFF = '没等到显示就离开了', FAIL = '加载失败，没有显示', EXP = '链接过期，没有显示';
const code = async (k, wait = 250) => { await btn(k, '查看收款码').click(); await k.wait(wait); };
for (const [name, how, again, want] of [['加载失败', 'fail', '重试', FAIL], ['已过期', 'exp', '重新获取', EXP]]) test('十五轮03 收款码' + name + '：记失败，不记已查看；重试成功后只有一条已查看', WEB, async k => {
  await begin(k, 0); await pick(k, ZJ); await demo(k, { img: how }); await code(k, 700); eq(ends(await read(k), ZJ), ASKED + '|' + want, '第一次'); await press(k, again); await k.wait(250); ok(await k.has('渠道正确，图片清楚完整'), '没显示'); const v = await read(k); eq(ends(v, ZJ), [ASKED, want, ASKED, SEEN].join('|'), '重试后'); await k.open('admin/AdmLogs.html'); await k.p.locator('main input').first().fill(v.o[ZJ].id); await k.wait(80); const s = await k.text(); ok(s.includes(want) && s.split('结果：已查看').length === 2, '日志页按单号查不到');
});
test('十五轮03 图片真的坏了：记加载失败；修好后重试记一次已查看', WEB, async k => {
  await begin(k, 0); await k.p.route(QR, r => r.abort()); await k.open(W); await pick(k, ZJ); await code(k); eq(ends(await read(k), ZJ), ASKED + '|' + FAIL, '坏图'); await k.p.unroute(QR); await press(k, '重试'); await k.wait(250); eq(ends(await read(k), ZJ), [ASKED, FAIL, ASKED, SEEN].join('|'), '重试');
});
test('十五轮03 图片没回来就换到别的单：记没等到；晚到的图片不记、不显示到新单上', WEB, async k => {
  let n = 0; await begin(k, 0); await k.p.route(QR, async r => { if (!n++) await new Promise(f => setTimeout(f, 700)); return r.continue().catch(() => {}); }); await k.open(W); await pick(k, ZJ); await btn(k, '查看收款码').click(); await k.wait(150); await pick(k, 'Tan Wei Ming'); await k.wait(900); let v = await read(k); eq([ends(v, ZJ), ends(v, 'Tan Wei Ming')].join('/'), ASKED + '|' + OFF + '/', '换单后'); eq(await k.p.locator('.po-code img').count(), 0, '新单显示了'); await code(k); v = await read(k); eq([ends(v, ZJ), ends(v, 'Tan Wei Ming')].join('/'), ASKED + '|' + OFF + '/' + ASKED + '|' + SEEN, '新单'); await pick(k, ZJ); await code(k); eq(ends(await read(k), ZJ), [ASKED, OFF, ASKED, SEEN].join('|'), '回来再看');
});
test('十五轮03 又点一次、换图片状态：上一次记没等到，每一次查看只有一个结果', WEB, async k => {
  await begin(k, 0); await pick(k, ZJ); await demo(k, { img: 'load' }); await btn(k, '查看收款码').click(); await k.wait(120); await k.tap('演示'); await k.p.getByRole('button', { name: '正常', exact: true }).first().click(); await k.tap('收起'); await k.wait(100); await code(k); eq(ends(await read(k), ZJ), [ASKED, OFF, ASKED, SEEN].join('|'), '结果');
});
test('十五轮03 图片的显示、出错重复回调：同一次查看只记一个结果', WEB, async k => {
  await begin(k, 0); await pick(k, ZJ); await code(k); await js(k, () => { const i = document.querySelector('.po-code img'); for (const e of ['load', 'load', 'error']) i.dispatchEvent(new Event(e)); }); await k.wait(200); eq(ends(await read(k), ZJ), ASKED + '|' + SEEN, '重复回调'); ok(await k.has('渠道正确，图片清楚完整'), '图没了');
});
test('十五轮03 图片加载时换了人、单子在别处办完：不显示，不记已查看', WEB, async k => {
  let go; await begin(k, 0); const a = await tab(k, null, DEAF); await a.p.route(QR, async r => { await new Promise(f => { go = f; }); return r.continue().catch(() => {}); }); await a.open(W); await pick(a, ZJ); await btn(a, '查看收款码').click(); await a.wait(150); await js(k, () => Adm.set('acc')); go(); await a.wait(300); ok(!(await a.has('渠道正确')), '换人后显示了'); let v = await read(k); eq(ends(v, ZJ), ASKED + '|身份变了，没有显示', '换人'); eq(logs(v, ZJ).map(l => l[1]).join(), '陈立,陈立', '记在谁名下'); await has(a, '换了', '换人的说明');
  await js(k, () => Adm.set('fin')); await a.p.reload(); await a.wait(100); await pick(a, 'Tan Wei Ming'); await btn(a, '查看收款码').click(); await a.wait(150); await js(k, id => Payout.act(id, 'a', 'rej', { why: '看不清' }), v.o['Tan Wei Ming'].id); go(); await a.wait(300); v = await read(k); eq(ends(v, 'Tan Wei Ming'), ASKED + '|单子已经办完，没有显示', '单子办完'); await has(a, '这张单已经变了', '说明');
});
for (const [name, go] of [['刷新页面', async k => { await k.p.reload(); await k.wait(200); }], ['换示例品牌再回来', async k => { await js(k, () => Page.sample.set('b')); await k.wait(200); eq((await read(k)).logs.length, 0, '记到另一个品牌里'); await js(k, () => Page.sample.set('')); await k.wait(200); }]]) test('十五轮03 图片没回来就' + name + '：补记没等到，只一条，不串品牌', WEB, async k => {
  await begin(k, 0); await pick(k, ZJ); await demo(k, { img: 'load' }); await btn(k, '查看收款码').click(); await k.wait(120); await go(k); eq(ends(await read(k), ZJ), ASKED + '|' + OFF, '补记'); await k.p.reload(); await k.wait(150); eq(ends(await read(k), ZJ), ASKED + '|' + OFF, '又记了一条');
});
test('十五轮03 「已查看」存不进去：图片不显示，也不能通过', WEB, async k => {
  let go; await begin(k, 0); await k.p.route(QR, async r => { await new Promise(f => { go = f; }); return r.continue().catch(() => {}); }); await k.open(W); await pick(k, ZJ); await btn(k, '查看收款码').click(); await k.wait(120); await js(k, () => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = function (a, b) { if (this === localStorage) throw new DOMException('满了', 'QuotaExceededError'); return window.real.call(this, a, b); }; }); go(); await k.wait(300); ok(!(await k.has('渠道正确')), '显示了'); eq(await k.p.locator('.po-code img').count(), 0, '图还在'); await js(k, () => { Storage.prototype.setItem = window.real; }); eq(ends(await read(k), ZJ), ASKED, '日志');
});
test('十五轮03 没有权限看收款码：不记申请也不记已查看；日志里没有卡号全文、图片地址、完整流水和回单', WEB, async k => {
  await begin(k); const n = (await read(k)).logs.length; await part(k, '待审核'); await pick(k, ZJ); await demo(k, { img: 'deny' }); eq(await btn(k, '查看收款码').count(), 0, '还能点'); eq((await read(k)).logs.length, n, '记了'); await demo(k, { img: 'fail' }); await code(k, 700); await press(k, '重试'); await k.wait(250); await lose(k, '打款', NY); await press(k, '按单号查结果'); await part(k, '待打款'); await pick(k, NY); await press(k, '显示完整卡号'); const t = JSON.stringify((await read(k)).logs); for (const s of [SLIP, '0000 0000', 'qr-receive', '.svg', '回单', 'file:', 'http']) ok(!t.includes(s), '日志里有 ' + s); ok(t.includes('尾号 7788') && t.includes('提现结果待查'), '日志不全');
});
