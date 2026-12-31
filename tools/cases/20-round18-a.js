// 第十八轮：确认提现时示例品牌被别处换掉，回来要先查；去原单时多出一张同额的，改由人来选
const { test, ok, eq, WEB } = require('../test.js');
const { tab, DLG, js, front, DEAF, TWO, E, TOP, press, has, sent, pass, yes } = require('../topup-kit.js');
const A = 'admin/', W = A + 'AdmWithdraw.html', NY = '宁远', HE = '何建军', SLIP = 'SIM-CHECK-8821', FROM = '打款账户 B';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), slot = (k, t) => k.p.getByLabel(t, { exact: true }).first();
const pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).first().click(); await k.wait(40); }, part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(40); };
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off());
const brand = async (k, v) => { await js(k, v => Page.sample.set(v), v); await k.wait(250); };
/* 当前品牌的提现、余额、日志；wait 是没查清的单号 */
const read = k => js(k, () => { Page.store.load(); return { o: Object.fromEntries(Payout.all().map(r => [r.n, [r.id, r.st, r.slip || '']])), bal: Acct.bal(), n: Adm.payouts().n, wait: Object.keys(Payout.holds()).filter(Payout.waiting).join(), logs: Adm.logs().map(r => r.c.slice(1, 5).join('/')) }; });
const money = v => JSON.stringify([v.o, v.bal, v.n]), held = v => v.logs.filter(l => l.includes('提现结果待查')).length;
const fill = async (k, no) => { await slot(k, '付款流水号').fill(no); if (await btn(k, '上传付款回单').count()) await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); };
const GO = {
  通过: async (k, n) => { await pick(k, n); return btn(k, '审核通过'); },
  驳回: async (k, n) => { await pick(k, n); await press(k, '驳回'); return btn(k, '确认驳回'); },
  打款: async (k, n, no = SLIP) => { await part(k, '待打款'); await pick(k, n); await fill(k, no); return btn(k, '确认打款'); },
  退回: async (k, n) => { await part(k, '待打款'); await pick(k, n); await press(k, '没转成功'); return btn(k, '退回零钱'); }
};
const NO = ['已经转好，确认打款', '没转成功', '审核通过', '驳回', '确认打款', '退回零钱'];
/* 打开这张单只能先查；NO 里的一个都不能有 */
const locked = async (k, id, m, st = '待打款') => { await part(k, st); await pick(k, NY); ok(await k.has('按单号查结果') && (await k.p.locator('main .adm-d').innerText()).includes(id), m + '：没要求先查'); for (const t of NO) eq(await btn(k, t).count(), 0, m + '，还能点「' + t + '」'); };
const begin = async (k, pay = 1) => { await k.open(A + 'AdmHome.html?clean=1'); await js(k, () => Adm.set('fin')); await k.open(W); if (pay) { await pick(k, NY); await press(k, '审核通过'); await k.wait(100); } return read(k); };
/* a 点了确认、正在排队，别处换到乙，放开队列。返回乙这边换之前的样子 */
const away = async (k, a, B) => { await hold(k); await front(a); await B.click(); await a.p.waitForTimeout(80); await js(k, () => Page.sample.set('b')); const other = await read(k); await let_(k); await a.wait(350); return other; };

/* ---------- 01 排队时换了品牌 ---------- */
for (const [how, init] of TWO) for (const [x, st] of [['打款', '待打款'], ['退回', '待打款'], ['通过', '待审核'], ['驳回', '待审核']]) test('十八轮01 确认' + x + '排队时换到乙再回来：三种窗口都只能先查，只记一次，乙不变（' + how + '）', WEB, async k => {
  const was = await begin(k, st === '待打款'), id = was.o[NY][0], a = await tab(k, null, init); await a.open(W); const other = await away(k, a, await GO[x](a, NY));
  const said = await a.text(), b1 = await read(k); eq([money(b1), b1.logs.length, b1.wait].join(), [money(other), other.logs.length, ''].join(), '乙变了');
  await brand(k, ''); const n = await tab(k); await n.open(W); await locked(n, id, '别的窗口', st); let v = await read(n); eq([money(v), held(v), v.wait].join(), [money(was), 1, id].join(), '甲的单子');
  await front(a); await a.p.reload(); await a.wait(200); await locked(a, id, '原窗口', st); await a.p.close(); const c = await tab(k); await c.open(W); await locked(c, id, '重新打开', st); v = await read(c); eq([money(v), held(v)].join(), [money(was), 1].join(), '记了几次'); if (init) ok(said.includes('还不知道有没有办成') && said.includes('先按单号查'), '没说结果还不知道');
});
test('十八轮01 待查时流水号留着，别的单不能用；查过以后用原来的流水号能接着办，只办一次', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await tab(k, null, DEAF); await a.open(W); await away(k, a, await GO.打款(a, NY)); await brand(k, ''); await k.p.reload(); await k.wait(120);
  eq(await js(k, ([s, f]) => { const r = Payout.used(s.toLowerCase(), f, 'x'); return r && r.id; }, [SLIP, FROM]), id, '流水号没占住'); await part(k, '待打款'); await pick(k, HE); await fill(k, SLIP); eq((await read(k)).o[HE][1], 'p', '别的单用上了'); await k.p.reload(); await k.wait(120);
  await locked(k, id, '查之前'); await press(k, '按单号查结果'); await k.wait(120); await has(k, '系统里还没有记上', '查的结果'); eq(await slot(k, '付款流水号').inputValue(), SLIP, '流水号没留着'); await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(150);
  const v = await read(k); eq([v.o[NY][1], v.o[NY][2], v.bal, v.wait].join(), ['done', SLIP, was.bal, ''].join(), '接着办'); eq([v.logs.filter(l => l.includes('/确认打款/' + id)).length, held(v)].join(), '1,1', '日志'); await front(a); await a.p.reload(); await a.wait(200); const e = await read(a); eq([money(e), e.logs.length].join(), [money(v), v.logs.length].join(), '原窗口回来又动了');
});
for (const [how, init] of TWO) test('十八轮01 原窗口停在乙就关掉：甲的单子照样要先查（' + how + '）', WEB, async k => {
  const was = await begin(k), a = await tab(k, null, init); await a.open(W); await away(k, a, await GO.打款(a, NY)); await a.p.close(); await brand(k, ''); await k.p.reload(); await k.wait(120); await locked(k, was.o[NY][0], '甲'); eq(held(await read(k)), 1, '记了几次');
});
test('十八轮01 已经查清的，原窗口晚回来也不会再记一次待查', WEB, async k => {
  const was = await begin(k), a = await tab(k, null, DEAF); await a.open(W); await away(k, a, await GO.打款(a, NY)); await brand(k, ''); await k.p.reload(); await k.wait(120); await part(k, '待打款'); await pick(k, NY); await press(k, '按单号查结果'); await k.wait(120); const v = await read(k); eq(v.wait, '', '没查清'); await front(a); await a.p.reload(); await a.wait(250); const e = await read(a); eq([e.wait, held(e), e.logs.length, money(e)].join(), ['', 1, v.logs.length, money(was)].join(), '又待查了');
});
test('十八轮01 没点确认、已经办成、明确没办成的，换品牌再回来都不多一步', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0]; await GO.打款(k, NY); await brand(k, 'b'); await brand(k, ''); let v = await read(k); eq([held(v), v.wait, money(v)].join(), [0, '', money(was)].join(), '没点确认'); await part(k, '待打款'); await pick(k, NY); eq(await btn(k, '已经转好，确认打款').count(), 1, '没点确认的不能办了');
  await (await GO.打款(k, HE, 'SIM-A')).click(); await k.wait(150); await (await GO.打款(k, NY, 'SIM-B')); const a = await tab(k, null, DEAF); await a.open(W); await part(a, '待打款'); await pick(a, NY); await fill(a, 'SIM-A'); await has(a, '已经', '重复流水没说明'); await brand(k, 'b'); await brand(k, ''); await k.p.reload(); await k.wait(120); v = await read(k); eq([v.o[HE][1], v.o[NY][1], held(v), v.wait].join(), 'done,p,0,', '办成的、重复流水的'); await part(k, '待打款'); await pick(k, NY); eq(await btn(k, '按单号查结果').count(), 0, '多了一步');
  /* 已经记上、只是记号没来得及划掉 */
  await part(k, '已结束'); await js(k, ([id, s, f]) => ask(id, { from: 'p', to: 'done', o: { slip: s, from: f }, who: 'fin', sent: Date.now() }), [v.o[HE][0], 'SIM-A', FROM]); await brand(k, 'b'); await brand(k, ''); const e = await read(k); eq([held(e), e.wait, e.logs.length].join(), [0, '', v.logs.length].join(), '办成的又待查'); eq(id, e.o[NY][0], '单号');
});

/* ---------- 02 去原单时候选变了 ---------- */
const FIVE = 'CZ20261228103512044', U = A + 'AdmRecharge.html?clean=1&u=ningyuan_88', link = k => k.p.locator('main a', { hasText: '去原单核对' }), list = k => k.p.getByRole('group', { name: '等核对的充值申请' }).locator('.k-cell'), right = k => k.p.locator('main .adm-d').innerText();
const form = k => k.p.locator('main .adm-d input:not([type=checkbox])').evaluateAll(l => l.map(i => i.value).join('|')), typed = async k => [await slot(k, '充多少（元）').inputValue(), await slot(k, '银行流水号').inputValue()].join('|');
const all = k => js(k, () => { Page.store.load(); return JSON.stringify([Dir.users().map(u => [u.id, u.bal]), Rech.all().length, Todo.past().length, Todo.rows().map(r => r.id), Adm.logs().length]); });
/* 旧页面：填好金额和流水号，这时只有一张对得上 */
const old = async (k, init, v = '500') => { await begin(k, 0); const a = await tab(k, null, init), w = await tab(k); await a.open(U); if (v) await a.fill('充多少（元）', v); await a.fill('银行流水号', 'DEMO-MATCH-18'); eq(await link(a).count(), 1, '一开始'); return [a, w]; };
const stay = async (a, n, m) => { ok(a.p.url().includes('AdmRecharge'), m + '：直接打开了'); eq(await list(a).count(), n, m + '：列了几张'); };
for (const [how, init] of TWO) for (const i of [0, 1]) test('十八轮02 又来一张同额的，点旧入口：原地列出两张，填的还在，选' + (i ? '原来' : '新来') + '那张就只开那张（' + how + '）', WEB, async k => {
  const [a, w] = await old(k, init), x = await sent(w, E.网页版, '500'), was = await all(k); await front(a); if (init) { eq(await link(a).count(), 1, '旧入口'); await link(a).click(); await a.wait(120); } await stay(a, 2, '同额'); if (init) await has(a, '刚刚又来了新的申请', '说明'); eq(await typed(a), '500|DEMO-MATCH-18', '填的丢了'); const T = (await list(a).allInnerTexts()).join(); for (const id of [FIVE, x]) ok(T.includes(id), '没列 ' + id);
  const id = i ? FIVE : x; await list(a).filter({ hasText: id }).click(); await a.wait(150); const t = await right(a); ok(t.includes(id) && !t.includes(i ? x : FIVE), '右边不是选的那张'); eq(await form(a), '|', '代填了'); eq(await all(k), was, '记账了');
});
test('十八轮02 多出来的是别的金额：还是直接打开原单', WEB, async k => {
  const [a, w] = await old(k, DEAF); await sent(w, E.网页版, '300'); const was = await all(k); await front(a); await link(a).click(); await a.wait(150); ok((await right(a)).includes(FIVE), '没打开原单'); eq(await form(a), '|', '代填了'); eq(await all(k), was, '记账了');
});
test('十八轮02 原单已经处理、又来一张同额的：提示重新核对，不自动打开新的', WEB, async k => {
  const [a, w] = await old(k, DEAF), x = await sent(w, E.网页版, '500'); await k.open(TOP + '?clean=1&o=' + FIVE); await pass(k, 'DEMO-DONE-18', '500'); await yes(k); const was = await all(k); await front(a); await link(a).click(); await a.wait(120); await has(a, '单号 ' + FIVE + ' 刚刚有变动', '说明'); ok(a.p.url().includes('AdmRecharge'), '跳走了'); eq(await typed(a), '500|DEMO-MATCH-18', '填的丢了'); eq(await all(k), was, '记账了');
  await link(a).click(); await a.wait(150); ok((await right(a)).includes(x), '自己再点才去新的那张');
});
test('十八轮02 没填金额时只有一张，后来多了一张：列出来选', WEB, async k => {
  const [a, w] = await old(k, DEAF, '');  await sent(w, E.网页版, '300'); await front(a); await link(a).click(); await a.wait(120); await stay(a, 2, '没填金额');
});
test('十八轮02 填的金额原来对不上，后来有一张对得上：不直接打开原来那张', WEB, async k => {
  const [a, w] = await old(k, DEAF, '200'); const y = await sent(w, E.网页版, '200'); await front(a); const n = await link(a).getAttribute('href'); ok(n.includes(FIVE), '旧入口'); await link(a).click(); await a.wait(120); ok(a.p.url().includes('AdmRecharge'), '直接打开了对不上的'); await has(a, '刚刚又来了新的申请', '说明'); ok((await link(a).getAttribute('href')).includes(y), '入口没换成对得上的');
});
test('十八轮02 列表里点名选了，之后又来第三张也照样打开选的那张；只用键盘也能选；同一流水还是只能记一次', WEB, async k => {
  const [a, w] = await old(k, DEAF); await sent(w, E.网页版, '500'); await front(a); await link(a).focus(); await a.p.keyboard.press('Enter'); await a.wait(120); await stay(a, 2, '键盘'); ok(await js(a, () => !!document.activeElement.closest('[aria-label="等核对的充值申请"]')), '焦点丢了'); await a.p.keyboard.press('Tab'); await sent(w, E.网页版, '500'); await front(a); await a.p.keyboard.press('Enter'); await a.wait(150); ok((await right(a)).includes(FIVE), '没打开选的那张');
  await pass(a, 'DEMO-MATCH-18', '500'); await yes(a); await k.open(A + 'AdmRecharge.html?clean=1&u=sunian'); await k.fill('充多少（元）', '500'); await k.fill('银行流水号', 'demo-match-18'); await k.tap('充值'); ok(await k.has('流水号已经用过'), '同一流水又能用'); eq(await k.p.locator(DLG).count(), 0, '开了确认框');
});
