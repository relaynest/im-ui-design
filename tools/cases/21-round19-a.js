// 第十九轮：点了确认、还在排队就把窗口关掉，也要先按单号查；没点确认、已有明确结果的不多一步
const { test, ok, eq, WEB } = require('../test.js');
const { tab, js, front, DEAF, TWO, press, has } = require('../topup-kit.js');
const A = 'admin/', W = A + 'AdmWithdraw.html', NY = '宁远', HE = '何建军', SLIP = 'SIM-CHECK-8821', FROM = '打款账户 B';
const btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last(), slot = (k, t) => k.p.getByLabel(t, { exact: true }).first();
const pick = async (k, n) => { await k.p.locator('.adm-q button').filter({ hasText: n }).first().click(); await k.wait(40); }, part = async (k, t) => { await k.p.locator('.po-tabs button').filter({ hasText: t }).click(); await k.wait(40); };
const hold = k => js(k, () => new Promise(on => navigator.locks.request('im-ui-demo', () => new Promise(off => { window.off = off; on(); })))), let_ = k => js(k, () => window.off());
const brand = async (k, v) => { await js(k, v => Page.sample.set(v), v); await k.wait(250); };
/* wait 是没查清的单号；left 是点了确认、还没拿掉的记录，办完以后应该是 0 */
const read = k => js(k, () => { Page.store.load(); return { o: Object.fromEntries(Payout.all().map(r => [r.n, [r.id, r.st, r.slip || '']])), bal: Acct.bal(), n: Adm.payouts().n, wait: Object.keys(Payout.holds()).filter(Payout.waiting).join(), logs: Adm.logs().map(r => r.c.slice(1, 5).join('/')), left: Object.keys(localStorage).filter(x => x.startsWith('im-ui-demo-wd/')).length }; });
const money = v => JSON.stringify([v.o, v.bal, v.n]), held = v => v.logs.filter(l => l.includes('提现结果待查')).length, did = (v, id) => v.logs.filter(l => l.includes('/确认打款/' + id)).length;
const fill = async (k, no) => { await slot(k, '付款流水号').fill(no); if (await btn(k, '上传付款回单').count()) await press(k, '上传付款回单'); await press(k, '已经转好，确认打款'); };
const GO = {
  通过: async (k, n) => { await pick(k, n); return btn(k, '审核通过'); },
  驳回: async (k, n) => { await pick(k, n); await press(k, '驳回'); return btn(k, '确认驳回'); },
  打款: async (k, n, no = SLIP) => { await part(k, '待打款'); await pick(k, n); await fill(k, no); return btn(k, '确认打款'); },
  退回: async (k, n) => { await part(k, '待打款'); await pick(k, n); await press(k, '没转成功'); return btn(k, '退回零钱'); }
};
const NO = ['已经转好，确认打款', '没转成功', '审核通过', '驳回', '确认打款', '退回零钱'];
const shut = async (k, id, m) => { ok(await k.has('按单号查结果') && (await k.p.locator('main .adm-d').innerText()).includes(id), m + '：没要求先查'); for (const t of NO) eq(await btn(k, t).count(), 0, m + '，还能点「' + t + '」'); };
const locked = async (k, id, m, st = '待打款') => { await part(k, st); await pick(k, NY); await shut(k, id, m); };
const begin = async (k, pay = 1) => { await k.open(A + 'AdmHome.html?clean=1'); await js(k, () => Adm.set('fin')); await k.open(W); if (pay) { await pick(k, NY); await press(k, '审核通过'); await k.wait(100); } return read(k); };
/* a 点了确认，正在排队 */
const queue = async (k, a, B) => { await hold(k); await front(a); await B.click(); await a.p.waitForTimeout(80); };
/* 开着的窗口自己补记，不算处理中。等到关掉的那一次有了着落，最多 3 秒，还没有就是没记上 */
const noted = async k => { for (let i = 0; i < 60 && (await read(k)).left; i++) await k.p.waitForTimeout(50); eq((await read(k)).left, 0, '开着的窗口没有自己补记'); await k.wait(60); };
const fresh = async (k, init) => { const n = await tab(k, null, init); await n.open(W); await n.wait(150); return n; };

/* ---------- 01 放开队列之前关窗 ---------- */
for (const [how, init] of TWO) for (const [x, st] of [['打款', '待打款'], ['退回', '待打款'], ['通过', '待审核'], ['驳回', '待审核']]) test('十九轮01 确认' + x + '还在排队，换到乙再关窗，之后才放开：回到甲只能先查，只记一次，乙不变（' + how + '）', WEB, async k => {
  const was = await begin(k, st === '待打款'), id = was.o[NY][0], a = await tab(k, null, init); await a.open(W); await queue(k, a, await GO[x](a, NY));
  await js(k, () => Page.sample.set('b')); const b0 = await read(k); await k.wait(380); await a.p.close(); await let_(k); await noted(k); const b1 = await read(k); eq([money(b1), b1.logs.length, b1.wait].join(), [money(b0), b0.logs.length, ''].join(), '乙变了');
  await brand(k, ''); await locked(k, id, '别的窗口', st); const n = await fresh(k); await locked(n, id, '重新打开', st); await n.p.reload(); await n.wait(150); await locked(n, id, '刷新后', st); const v = await read(n); eq([money(v), held(v), v.wait, v.left].join(), [money(was), 1, id, 0].join(), '甲的单子');
});
test('十九轮01 没换品牌，排队时关窗：开着的窗口自己变成先查，不用刷新；停在旧画面的窗口再点确认也办不了', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k), d = await fresh(k, DEAF); await GO.打款(d, NY, 'SIM-OTHER'); await part(k, '待打款'); await pick(k, NY); eq(await btn(k, '没转成功').count(), 1, '一开始'); await queue(k, a, await GO.打款(a, NY)); await a.p.close(); await let_(k); await noted(k);
  await shut(k, id, '开着的窗口'); await front(d); await btn(d, '确认打款').click(); await d.wait(250); await has(d, '待查', '旧画面'); const v = await read(k); eq([money(v), held(v), v.wait, v.left].join(), [money(was), 1, id, 0].join(), '甲的单子');
});
test('十九轮01 只剩停在旧画面的窗口，别处都关了：它点确认时先记成待查，不会打款', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k), d = await fresh(k, DEAF); await (await GO.打款(d, NY, 'SIM-OTHER')).waitFor(); await k.open('app/About.html?clean=1'); await queue(k, a, await GO.打款(a, NY)); await a.p.close(); await let_(k); await front(d); await btn(d, '确认打款').click(); await d.wait(300); await has(d, '待查', '旧画面'); const v = await read(d); eq([money(v), held(v), v.wait, v.left].join(), [money(was), 1, id, 0].join(), '甲的单子');
});
test('十九轮01 关窗后从别的后台页面看，也是结果待查', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k), t = await tab(k); await t.open('app/About.html?clean=1'); await k.open('app/About.html?clean=1'); await queue(k, a, await GO.打款(a, NY)); await a.p.close(); await let_(k); await t.open(A + 'AdmTrades.html?clean=1'); await t.wait(200); const v = await read(t); eq([v.wait, held(v), v.left].join(), [id, 1, 0].join(), '交易记录页'); eq(money(v), money(was), '单子和零钱');
});
test('十九轮01 关窗后流水号还占着，查过再用原来的流水号接着办，只办一次', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k); await queue(k, a, await GO.打款(a, NY)); await a.p.close(); await let_(k); await noted(k);
  await (await GO.打款(k, HE, ' sim-check-8821 ')).click().catch(() => {}); await k.wait(120); eq((await read(k)).o[HE][1], 'p', '别的单用上了'); await k.p.reload(); await k.wait(120); await locked(k, id, '查之前'); await press(k, '按单号查结果'); await k.wait(120); await has(k, '系统里还没有记上', '查的结果'); eq(await slot(k, '付款流水号').inputValue(), SLIP, '流水号没留着');
  await press(k, '已经转好，确认打款'); await press(k, '确认打款'); await k.wait(150); const v = await read(k); eq([v.o[NY].slice(1), v.bal, v.wait, did(v, id), held(v), v.left].join(), ['done', SLIP, was.bal, '', 1, 1, 0].join(), '接着办');
});
test('十九轮01 两个窗口都点过确认、流水号不一样，都关了：两次都要查，查完才能办', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k), b = await fresh(k), B = await GO.打款(b, NY, 'SIM-SECOND'); await queue(k, a, await GO.打款(a, NY)); await front(b); await B.click(); await b.p.waitForTimeout(80); await a.p.close(); await b.p.close(); await let_(k); await k.wait(400);
  await locked(k, id, '第一次'); await press(k, '按单号查结果'); await k.wait(400); await k.p.reload(); await k.wait(150); await locked(k, id, '第二次'); let v = await read(k); eq([money(v), held(v)].join(), [money(was), 2].join(), '两次各记一次'); await press(k, '按单号查结果'); await k.wait(300); v = await read(k); eq([v.wait, v.left, held(v), money(v)].join(), ['', 0, 2, money(was)].join(), '查完');
});
test('十九轮01 停在旧画面的窗口，排队时别处换到乙，画面停住不报错；有了结果说明还不知道，回甲只能先查', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k, DEAF); await queue(k, a, await GO.打款(a, NY)); await js(k, () => Page.sample.set('b')); await js(a, () => Page.now.forceUpdate()); await a.p.waitForTimeout(100); ok((await a.p.locator('[role=dialog]').last().innerText()).includes('500.00'), '画面没停住'); await let_(k); await a.wait(300); await has(a, '还不知道有没有办成', '结果'); await a.p.close(); await brand(k, ''); await noted(k); await locked(k, id, '甲'); eq(held(await read(k)), 1, '记了几次');
});

/* ---------- 对照：不多一步 ---------- */
for (const [how, other] of [['只有一个窗口', 0], ['旁边还开着一个提现页', 1]]) test('十九轮01 对照：同一个人点完确认马上刷新，照样自己接着办完，只办一次（' + how + '）', WEB, async k => {
  const was = await begin(k), id = was.o[NY][0], a = await fresh(k); if (!other) await k.open('app/About.html?clean=1'); await queue(k, a, await GO.打款(a, NY)); await a.p.reload(); await a.p.waitForTimeout(150); await let_(k); await a.wait(400); const v = await read(a); eq([v.o[NY].slice(1), v.bal, v.wait, did(v, id), v.left].join(), ['done', SLIP, was.bal, '', 1, 0].join(), '刷新后'); eq(await btn(a, '按单号查结果').count(), 0, '多了一步');
});
test('十九轮01 对照：离开时别处已经查清，10 秒内回来也不会自己再办', WEB, async k => {
  const was = await begin(k), a = await fresh(k); await queue(k, a, await GO.打款(a, NY)); await a.p.goto('about:blank'); await let_(k); await noted(k); await locked(k, was.o[NY][0], '别处'); await press(k, '按单号查结果'); await k.wait(200); const v = await read(k); await a.open(W); await a.wait(300); const e = await read(a); eq([money(e), e.wait, held(e), e.logs.length, e.left].join(), [money(was), '', 1, v.logs.length, 0].join(), '回来后');
});
test('十九轮01 对照：没点确认、已经办成、重复流水、明确没办成，关窗后都不多一步，也不留记录', WEB, async k => {
  const was = await begin(k), a = await fresh(k); await GO.打款(a, NY); await hold(k); await a.p.close(); await let_(k); await k.wait(200); let v = await read(k); eq([money(v), held(v), v.wait, v.left].join(), [money(was), 0, '', 0].join(), '没点确认');
  const b = await fresh(k); await (await GO.打款(b, HE, 'SIM-A')).click(); await b.wait(200); await b.p.close(); const c = await fresh(k); await part(c, '待打款'); await pick(c, NY); await fill(c, 'SIM-A'); await c.p.close(); v = await read(k); eq([v.o[HE][1], v.o[NY][1], held(v), v.wait, v.left].join(), 'done,p,0,,0', '办成的、重复流水的');
  /* 存不进去：明确没有办成 */
  const d = await fresh(k), B = await GO.打款(d, NY); await js(d, () => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (x, y) { if (x === 'im-ui-demo') throw new Error('满了'); return s.call(this, x, y); }; }); await B.click(); await d.wait(250); await has(d, '没有保存成功', '说明'); await d.p.close(); await k.p.reload(); await k.wait(200); v = await read(k); eq([v.o[NY][1], held(v), v.wait, v.left].join(), 'p,0,,0', '明确没办成'); await part(k, '待打款'); await pick(k, NY); eq(await btn(k, '已经转好，确认打款').count(), 1, '不能办了');
});
test('十九轮01 恢复演示数据时，没办完的记录一起清掉', WEB, async k => {
  await begin(k); const a = await fresh(k); await k.open('app/About.html?clean=1'); await queue(k, a, await GO.打款(a, NY)); await a.p.close(); await let_(k); eq(await js(k, () => { const n = () => Object.keys(localStorage).filter(x => x.startsWith('im-ui-demo-wd/')).length, was = n(); Page.reset(); return was + ',' + n(); }), '1,0', '清掉');
});
