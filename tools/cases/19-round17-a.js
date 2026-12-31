// 第十七轮：同一笔来款只入账一次；审核成功加到这张单所属的用户；「去原单核对」打开对应的单
const { test, ok, eq, WEB } = require('../test.js');
const { tab, DLG, js, front, DEAF, TWO, E, TOP, has, sent, choose, pass, yes, reject } = require('../topup-kit.js');
const A = 'admin/', as = (k, w) => js(k, w => Adm.set(w), w), dlg = k => k.p.locator(DLG).last(), REF = 'DEMO-REF-0171';
const row = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).first().click(); await k.wait(50); }, right = k => k.p.locator('main .adm-d').innerText();
/* 审核宁远那笔 500 元，停在确认框；人工充值停在确认框 */
const review = async (k, ref, n = '宁远', v = '500') => { await k.open(TOP + '?clean=1'); await row(k, n); await pass(k, ref, v); };
const manual = async (k, ref, u = 'sunian', v = '500', why) => { await k.open(A + 'AdmRecharge.html?clean=1&u=' + u); if (why) await k.p.getByLabel('入账依据', { exact: true }).selectOption(why); await k.fill('充多少（元）', v); await k.fill(why ? '依据说明' : '银行流水号', ref); await k.tap('充值', { wait: 60 }); };
const sure = k => dlg(k).getByRole('button', { name: /^确认充值/ }).click().then(() => k.wait(150)), press = async (k, re) => { const b = dlg(k).getByRole('button', { name: re }); if (await k.p.locator(DLG).count() && await b.count()) { await b.click(); await k.wait(150); } };
/* 账上的样子：两个人的余额、人工充值几笔、审核过几笔、还在不在待办、两种成功日志一共几条 */
const now = k => js(k, () => { Page.store.load(); return [Dir.user('sunian').bal, Dir.user('ningyuan_88').bal, Rech.all().length, Todo.past().length, +Todo.rows().some(r => r.id === 'CZ20261228103512044'), Adm.logs().filter(l => ['人工充值', '充值存入零钱'].includes(l.c[2])).length].join(); });
const ZERO = '50000,128650,0,0,1,0', MAN = '100000,128650,1,0,1,1', REV = '50000,178650,0,1,0,1', two = async (k, init) => { await k.open(A + 'AdmHome.html?clean=1'); await as(k, 'fin'); eq(await now(k), ZERO, '一开始'); return tab(k, WEB, init); };

/* ---------- 01 同一流水 ---------- */
for (const [how, init] of TWO) {
  test('十七轮01 审核停在确认框，人工充值先用掉这个流水号：审核停下，原申请还在（' + how + '）', WEB, async k => {
    const a = await two(k, init); await review(a, REF); await manual(k, REF); await sure(k); eq(await now(k), MAN, '人工充值'); await front(a); await press(a, /^确认存入/); await has(a, '流水号刚刚已经用过了', '提示'); eq(await now(a), MAN, '又入了一次');
    await a.p.reload(); await a.wait(120); eq(await now(a), MAN, '刷新以后'); await row(a, '宁远'); await pass(a, REF, '500'); ok((await right(a)).includes('流水号已经用过了'), '刷新后重试没拦'); eq(await now(a), MAN, '重试以后'); await pass(a, 'DEMO-REF-0172', '500'); await yes(a); eq(await now(a), '100000,178650,1,1,0,2', '换成对的流水号能办');
  });
  test('十七轮01 人工充值停在确认框，审核先用掉这个流水号：人工充值停下（' + how + '）', WEB, async k => {
    const b = await two(k, init); await manual(b, REF); await review(k, REF); await yes(k); eq(await now(k), REV, '审核'); await front(b); await press(b, /^确认充值/); await has(b, '流水号已经用过', '提示'); eq(await now(b), REV, '又入了一次'); await b.p.reload(); await b.wait(100); await manual(b, REF); ok(await b.has('流水号已经用过'), '刷新后重试没拦'); eq(await now(b), REV, '重试以后');
  });
}
for (const first of ['审核', '人工充值']) test('十七轮01 两个窗口同一刻确认（' + first + '先点），连点两下：只有一笔', WEB, async k => {
  const a = await two(k, DEAF); await review(a, REF); await manual(k, REF); const hit = (x, re) => js(x, re => { const b = [...document.querySelectorAll('[role=dialog] button')].find(b => new RegExp(re).test(b.innerText)); b.click(); b.click(); }, re);
  const L = [() => hit(a, '^确认存入'), () => hit(k, '^确认充值')]; if (first !== '审核') L.reverse(); await Promise.all(L.map(f => f())); await a.wait(400); await k.wait(400); const s = await now(k); ok(s === MAN || s === REV, '不是只有一笔：' + s); eq(await now(a), s, '两边不一样');
});
test('十七轮01 大小写、空白、全角不算不同；两边都一样；不同流水各自能办', WEB, async k => {
  await two(k); await manual(k, REF); await sure(k); for (const v of ['demo-ref-0171', ' DEMO-REF- 0171 ', 'ＤＥＭＯ－ＲＥＦ－０１７１']) { await review(k, v); ok((await right(k)).includes('流水号已经用过了'), '审核没拦「' + v + '」'); eq(await k.p.locator(DLG).count(), 0, '还开了确认框'); await manual(k, v, 'anran_01'); ok(await k.has('流水号已经用过'), '人工没拦「' + v + '」'); }
  eq(await now(k), MAN, '多入了'); await review(k, 'DEMO-REF-0199'); await yes(k); eq(await now(k), '100000,178650,1,1,0,2', '不同流水');
});
test('十七轮01 示例品牌乙用同一个流水号不受影响；换了操作人就停，流水号也没有占住', WEB, async k => {
  const a = await two(k); await review(a, REF); await as(k, 'acc'); await front(a); await press(a, /^确认存入/); eq(await now(a), ZERO, '换了人还存了'); eq(await js(a, () => Bank.used('DEMO-REF-0171')), '', '占了流水号');
  await as(k, 'fin'); await manual(k, REF); await sure(k); await js(k, () => Page.sample.set('b')); await k.wait(200); eq(await js(k, () => Bank.used('DEMO-REF-0171')), '', '甲的流水号算到乙'); await js(k, () => Adm.set('fin')); await review(k, REF); await yes(k); eq((await now(k)).split(',').slice(3).join(), '1,0,1', '乙办不了'); await js(k, () => Page.sample.set('')); await k.wait(200); eq(await now(k), MAN, '甲被动了');
});
for (const [t, net, done] of [['没有充上', 'lost', 0], ['已经充上', 'late', 1]]) test('十七轮01 人工充值结果待查，其实' + t + '：查清以前审核不能用这个流水号', WEB, async k => {
  await two(k); await manual(k, REF); await js(k, n => Page.now.setState({ net: n }), net); await sure(k); ok(await k.has('还不知道有没有充上'), '没有待查'); await review(k, 'demo-ref-0171'); ok(/流水号(用在一笔还没查到结果|已经用过)/.test(await right(k)), '没拦'); eq((await now(k)).split(',')[1], '128650', '存进去了');
  await k.open(A + 'AdmRecharge.html?clean=1'); await k.tap('查结果', { wait: 150 }); await review(k, REF); if (done) { ok((await right(k)).includes('已经用过'), '查清以后又能用'); eq(await now(k), '100000,128650,1,0,1,1', '余额'); } else { await yes(k); eq(await now(k), REV, '没充上的，查清以后用不了'); }
});
test('十七轮01 活动奖励等依据照原来的规则：写的字和流水号一样也不互相影响', WEB, async k => {
  await two(k); await manual(k, REF, 'sunian', '5', '活动奖励'); await sure(k); await review(k, REF); await yes(k); eq(await now(k), '50500,178650,1,1,0,2', '互相影响了'); await manual(k, REF, 'anran_01', '5', '活动奖励'); await sure(k); eq((await now(k)).split(',')[2], '2', '活动奖励被流水号拦住'); await manual(k, REF, 'anran_01', '5', '活动奖励'); ok(await k.has('同样的依据和金额'), '同人同依据同金额没拦');
});

/* ---------- 02 加到所属用户 ---------- */
const D = [['宁远', 'ningyuan_88', 'CZ20261228103512044', '500', 128650], ['李文博', 'liwenbo_88', 'CZ20261228095214731', '2000', 0], ['周建', 'laozhou', 'CZ20261228093026418', '20000', 1200000], ['Ahmad Faiz', 'ahmadfaiz', 'CZ20261228091841205', '800', 120000], ['林晓雨', 'xiaoyu_lin', 'CZ20261228090533862', '300', 146000]];
const every = k => js(k, () => { Page.store.load(); return Object.fromEntries(Dir.users().map(u => [u.id, u.bal])); }), yuan = f => (f / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
for (const [n, u, id, v, was] of D) test('十七轮02 ' + n + ' ' + v + ' 元存入：只给本人加一次，详情、流水、待办、日志一致，刷新和换品牌都不变', WEB, async k => {
  await two(k); const old = await every(k), see = await tab(k); eq(old[u], was, '审核前'); await see.open(A + 'AdmUsers.html?clean=1&id=' + u); ok((await see.text()).includes(yuan(was)), '详情审核前'); await review(k, 'DEMO-ONE-' + v, n, v); await yes(k); const end = was + v * 100;
  const same = async w => { const t = await every(k); eq(t[u], end, w + '余额'); eq(Object.keys(t).filter(x => t[x] !== old[x]).join(), u, w + '动了别人'); eq(await js(k, id => [Ord.get(id).st, Ord.get(id).fen, Todo.rows().some(r => r.id === id), Adm.logs().filter(l => l.c[2] === '充值存入零钱' && l.c[3] === id).length].join(), id), '成功,' + v * 100 + ',false,1', w + '单子'); };
  await same('存入后'); await k.p.reload(); await k.wait(100); await k.p.reload(); await k.wait(100); await same('刷新后'); await front(see); await see.p.reload(); await see.wait(100); ok((await see.text()).includes(yuan(end)), '详情没变'); await js(k, () => Page.sample.set('b')); await k.wait(200); eq((await every(k))[u], u === 'ningyuan_88' ? (await js(k, () => Acct.bal())) : was, '乙也加了'); await js(k, () => Page.sample.set('')); await k.wait(200); await same('换回来');
  await k.open(A + 'AdmTrade.html?id=' + id); ok(await k.has('DEMO-ONE-' + v) && await k.has('成功'), '交易详情');
});
test('十七轮02 驳回、金额不符都不加钱；用户新提交的单只加一次', WEB, async k => {
  await two(k); const w = await tab(k), x = await sent(w, E.网页版, '300'), old = await every(k); await k.open(TOP + '?clean=1'); await row(k, '周建'); await (await reject(k, '重复提交'))(); await row(k, '李文博'); await pass(k, 'DEMO-GAP', '1999'); eq(await k.p.locator(DLG).count(), 0, '金额不符还能确认'); eq(JSON.stringify(await every(k)), JSON.stringify(old), '不该加钱');
  await choose(k, x); await pass(k, 'DEMO-NEW', '300'); await yes(k); const t = await every(k); eq(t.ningyuan_88 - old.ningyuan_88, 30000, '新单加了几次'); await k.p.reload(); await k.wait(100); eq(JSON.stringify(await every(k)), JSON.stringify(t), '刷新后');
});

/* ---------- 03 去原单 ---------- */
const FIVE = 'CZ20261228103512044', ask = async (k, v) => { await k.fill('充多少（元）', v); await k.wait(40); }, link = k => k.p.locator('main a', { hasText: '去原单核对' }), list = k => k.p.getByRole('group', { name: '等核对的充值申请' }).locator('.k-cell'), form = k => k.p.locator('main input:not([type=checkbox])').evaluateAll(l => l.map(i => i.value).join('|'));
const has2 = async (k, id, w) => { ok((await right(k)).includes(id), w + '，右边是 ' + (await right(k)).slice(0, 160)); };
test('十七轮03 填多少就去哪张单：500 元去 500 元那张，300 元去 300 元那张；只打开，不记账也不代填', WEB, async k => {
  await two(k); const w = await tab(k), x = await sent(w, E.网页版, '300'), s = await every(k); for (const [v, id] of [['500', FIVE], ['300', x]]) { await manual(k, 'DEMO-MATCH', 'ningyuan_88', v); ok(await k.has('不要另外充值'), '没拦住'); eq(await link(k).count(), 1, '入口'); await link(k).click(); await k.wait(150); await has2(k, id, v + ' 元'); eq(await form(k), '|', '代填了'); await k.p.reload(); await k.wait(100); await has2(k, id, '刷新后'); }
  eq(JSON.stringify(await every(k)), JSON.stringify(s), '记账了'); await k.p.locator('.adm-back').click(); await k.wait(120); eq(await k.p.getByLabel('充多少（元）', { exact: true }).inputValue(), '300', '回来以后金额没了');
});
test('十七轮03 两张同额的申请：列出金额、时间、附言、单号，由人来选；没填金额也不默认挑一张', WEB, async k => {
  await two(k); const w = await tab(k), x = await sent(w, E.网页版, '500'), y = await sent(w, E.网页版, '300'); await manual(k, 'DEMO-MATCH', 'ningyuan_88', '500'); ok(await k.has('2 笔同样金额'), '没写几笔'); eq(await link(k).count(), 0, '替人挑了一张'); const L = (await list(k).allInnerTexts()).map(t => t.replace(/\s+/g, ' ')); eq(L.length, 2, '列了几张'); for (const id of [FIVE, x]) ok(L.some(t => t.includes(id) && t.includes('500.00 元') && /12-28 \d\d:/.test(t) && /附言 CZ\d/.test(t)), '缺 ' + id + '：' + L);
  await list(k).filter({ hasText: x }).click(); await k.wait(150); await has2(k, x, '选了新的'); await k.p.locator('.adm-back').click(); await k.wait(120); await list(k).filter({ hasText: FIVE }).click(); await k.wait(150); await has2(k, FIVE, '选了旧的'); await k.p.locator('.adm-back').click(); await k.wait(120); await ask(k, ''); eq(await list(k).count(), 3, '没填金额时'); eq(await link(k).count(), 0, '没填金额就挑了'); await ask(k, '300'); await link(k).click(); await k.wait(150); await has2(k, y, '300 元');
});
for (const [how, init] of TWO) test('十七轮03 点之前原单刚被处理：不打开别的单，请重新核对（' + how + '）', WEB, async k => {
  const b = await two(k, init); await manual(b, 'DEMO-MATCH', 'ningyuan_88', '500'); const u = await link(b).getAttribute('href'); await review(k, 'DEMO-DONE'); await yes(k); await front(b); if (init) { await link(b).click(); await b.wait(100); ok(await b.has('刚刚有变动'), '没说明'); } eq(await link(b).count(), 0, '还指着旧单'); ok(b.p.url().includes('AdmRecharge'), '跳走了');
  await b.open(A + u); ok(await b.has('已经处理过'), '直接打开旧网址没说明'); eq(await b.p.getByRole('button', { name: '核对入账' }).count(), 0, '拿别人的单顶替'); eq(await b.p.locator('.adm-q button[aria-current=true]').count(), 0, '左边选中了别人'); await row(b, '林晓雨'); await has2(b, 'CZ20261228090533862', '自己选');
});
test('十七轮03 换一个用户：提示和入口跟着换；没有申请的人不提示', WEB, async k => {
  await two(k); await manual(k, 'DEMO-MATCH', 'ningyuan_88', '500'); await k.tap('换人'); await k.p.locator('main .k-search input').first().fill('xiaoyu_lin'); await k.wait(50); await k.p.locator('.adm-rows .k-cell').first().click(); await k.wait(60); await link(k).click(); await k.wait(150); await has2(k, 'CZ20261228090533862', '林晓雨'); await k.open(A + 'AdmRecharge.html?clean=1&u=sunian'); eq(await link(k).count() + await list(k).count(), 0, '苏念没有申请');
});
