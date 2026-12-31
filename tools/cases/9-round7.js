// 第七轮：签到规则按档位合并、去掉一档后屏幕和保存一致、功能开关和品牌外观各改各的
const { test, eq, ok, APP, WEB } = require('../test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', dlg = k => k.p.locator(DLG).last().innerText(), js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(90); };
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const yes = async (k, t) => { await k.p.locator(DLG).last().getByRole('button', { name: t, exact: true }).click(); await k.wait(80); }, AGAIN = '核对过了，保存', gone = async k => eq(await k.p.locator(DLG).count(), 0, '弹窗没关');

/* ---------- 签到规则 ---------- */
const CK = 'admin/AdmCheckin.html?t=0&clean=1', M = '连续奖励', D = '连续天数', cell = (k, l, i) => k.p.getByLabel(l, { exact: true }).nth(i), set = async (k, l, i, v) => { await cell(k, l, i).fill(v); await k.wait(30); };
const rule = k => js(k, () => JSON.stringify(Sign.rule().bonus)), screen = async k => { const g = l => k.p.getByLabel(l, { exact: true }).evaluateAll(e => e.map(x => x.value)); const d = await g(D), m = await g(M); return d.map((x, i) => x + ':' + m[i]).join(' '); }, saved = k => js(k, () => Sign.rule().bonus.map(([d, m]) => d + ':' + (m / 100).toFixed(2)).join(' ')), logs = k => js(k, () => { Page.store.load(); return Adm.logs().map(l => l.c[4]); });
const del = async (k, i) => { await k.p.getByRole('button', { name: '去掉', exact: true }).nth(i).click(); await k.wait(40); }, save = async k => { await k.tap('保存修改'); await yes(k, '保存'); await gone(k); };
/* 两个标签页都停在同一份规则上：b 先改不保存，a 改好保存，再回到 b 提交 */
const two = async (k, deaf, mine, his) => { await k.as('sup'); const b = await tab(k, null, deaf); await b.open(CK); await mine(b); await k.open(CK); await his(k); await save(k); await front(b); return b; }, first = async b => { await b.tap('保存修改'); await yes(b, '保存'); return dlg(b); };
for (const [name, deaf] of TWO)
  test('七轮01 两页改不同的档：先核对，两边的修改都在，日志只记各自改的（' + name + '）', WEB, async k => {
    const b = await two(k, deaf, b => set(b, M, 1, '0.99'), a => set(a, M, 0, '0.50')), t = await first(b); ok(t.includes('刚刚在别处改过') && t.includes('连续 3 天 0.50 元，连续 7 天 0.99 元') && t.includes('0.88 → 0.99 元'), '核对的内容不对：' + t); eq(await rule(b), '[[3,50],[7,88]]', '没核对就写进去了'); await b.p.keyboard.press('Escape'); await b.wait(80); eq(await screen(b), '3:0.50 7:0.99', '关掉提示以后的表单');
    await save(b); eq(await rule(b), '[[3,50],[7,99]]', '保存后'); await b.p.reload(); await b.wait(100); eq(await screen(b), '3:0.50 7:0.99', '刷新后'); const l = await logs(b); eq(l.length, 2, '日志条数'); ok(l[0].includes('0.88 → 0.99') && !l[0].includes('连续 3 天') && l[1].includes('0.20 → 0.50') && !l[1].includes('连续 7 天'), '日志多记了：' + l);
    const p = await tab(k, APP); await p.open('app/CheckIn.html?clean=1'); eq(await js(p, () => [Sign.amt(3), Sign.amt(7), Sign.amt(5)].join()), '50,99,10', 'App 的金额'); ok((await p.p.locator('.ck-days').innerText()).includes('0.99'), 'App 第 7 天没变');
  });
test('七轮01 同一档两边都改：列出开始改时、现在、保存后', WEB, async k => {
  const b = await two(k, DEAF, b => set(b, M, 0, '0.60'), a => set(a, M, 0, '0.50')), t = await first(b); ok(t.includes('两边都改了') && /开始改时\s+连续 3 天 0\.20 元/.test(t) && /现在\s+连续 3 天 0\.50 元/.test(t) && /保存后\s+连续 3 天 0\.60 元/.test(t), '没列清楚：' + t); eq(await rule(b), '[[3,50],[7,88]]', '提前写了'); await yes(b, AGAIN); eq(await rule(b), '[[3,60],[7,88]]', '结果'); ok((await logs(b))[0].includes('0.50 → 0.60'), '日志的前值');
});
test('七轮01 一边改天数、一边改同一档的金额：核对后两项都在；改回看到的数也算修改', WEB, async k => {
  const b = await two(k, null, b => set(b, M, 1, '0.99'), a => set(a, D, 1, '10')); eq(await screen(b), '3:0.20 10:0.99', '没有对到同一档'); const t = await first(b); ok(t.includes('连续 7 天 0.88 元') && t.includes('连续 10 天 0.88 元') && t.includes('连续 10 天 0.99 元'), '没列清楚：' + t); await yes(b, AGAIN); eq(await rule(b), '[[3,20],[10,99]]', '结果');
  await k.p.bringToFront(); await set(k, M, 0, '0.70'); await front(b); await set(b, M, 0, '0.50'); await save(b); await front(k); await set(k, M, 0, '0.20'); await first(k); ok((await dlg(k)).includes('0.50 → 0.20'), '改回原来的数被吞掉了：' + await dlg(k)); await yes(k, AGAIN); eq(await rule(k), '[[3,20],[10,99]]', '改回原来的数');
});
test('七轮01 别处去掉了我在改的档：写明后才重新加上；放弃就按最新的', WEB, async k => {
  const b = await two(k, null, b => set(b, M, 0, '0.60'), a => del(a, 0)); ok(await b.has('别处已经去掉这一档'), '画面没说明'); const t = await first(b); ok(t.includes('重新加上') && t.includes('已去掉') && t.includes('连续 3 天 0.20 元') && t.includes('连续 3 天 0.60 元'), '没列清楚：' + t); eq(await rule(b), '[[7,88]]', '提前加回来了'); await yes(b, '再看看'); const c = await tab(k); await c.open(CK); await b.p.bringToFront(); await b.tap('放弃我的修改'); eq(await screen(b), '7:0.88', '放弃后'); eq(await b.p.getByRole('button', { name: '保存修改' }).getAttribute('aria-disabled'), 'true', '还有没保存的');
  await set(b, M, 0, '0.60'); await front(c); await del(c, 0); await save(c); await front(b); await first(b); await yes(b, AGAIN); eq(await rule(b), '[[7,60]]', '重新加上');
});
test('七轮01 我去掉的档别处刚改过：列出三个值，确认后才去掉；两边都去掉就不用再存', WEB, async k => {
  const b = await two(k, DEAF, b => del(b, 0), a => set(a, M, 0, '0.50')), t = await first(b); ok(t.includes('连续 3 天 0.20 元') && t.includes('连续 3 天 0.50 元') && t.includes('去掉这一档'), '没列清楚：' + t); eq(await rule(b), '[[3,50],[7,88]]', '提前去掉了'); await yes(b, AGAIN); eq(await rule(b), '[[7,88]]', '结果');
  await b.open(CK); await b.tap('加一档连续奖励'); await save(b); const c = await tab(k); await c.open(CK); await del(c, 0); await k.p.bringToFront(); await k.open(CK); await del(k, 0); await save(k); await front(c); eq(await screen(c), '14:1.00', '画面'); await c.tap('保存修改'); ok(await c.has('没有修改'), '又存了一次'); eq(await rule(c), '[[14,100]]', '多去掉了');
});
test('七轮01 两边都加了同样天数的一档：合并后拦住，改好再存，两档都在', WEB, async k => {
  const b = await two(k, DEAF, b => b.tap('加一档连续奖励'), async a => { await a.tap('加一档连续奖励'); await set(a, M, 2, '1.50'); }); await b.tap('保存修改'); if (await b.p.locator(DLG).count()) { await yes(b, '保存').catch(() => {}); } ok(await b.has('连续天数不能重复'), '没拦住'); eq(await b.p.getByRole('button', { name: AGAIN }).count(), 0, '还能保存'); eq(await rule(b), '[[3,20],[7,88],[14,150]]', '写进去了'); if (await b.p.locator(DLG).count()) await yes(b, '回去修改'); eq(await screen(b), '3:0.20 7:0.88 14:1.50 14:1.00', '表单'); await set(b, D, 3, '21'); await first(b).catch(() => {}); await yes(b, AGAIN); eq(await rule(b), '[[3,20],[7,88],[14,150],[21,100]]', '两档');
});
test('七轮01 核对时又有人改了、没了权限：都不写进去', WEB, async k => {
  const b = await two(k, DEAF, b => set(b, M, 1, '0.99'), a => set(a, M, 0, '0.50')); await first(b); await k.p.bringToFront(); await set(k, M, 0, '0.40'); await save(k); await b.p.bringToFront(); await yes(b, AGAIN); ok((await dlg(b)).includes('连续 3 天 0.40 元'), '没有换成最新的'); eq(await rule(b), '[[3,40],[7,88]]', '按旧内容存了'); const n = (await logs(b)).length; await k.as('fin'); await b.p.bringToFront(); await yes(b, AGAIN); ok((await dlg(b)).includes('没有这项权限'), '没拦住'); eq(await rule(b), '[[3,40],[7,88]]', '没有权限还是存了'); eq((await logs(b)).length, n, '写了日志');
});
test('七轮01 旧确认框没关、别处又关了签到：一起核对，开关不会被改回去', WEB, async k => {
  await k.as('sup'); const b = await tab(k, null, DEAF); await b.open(CK); await set(b, M, 1, '0.99'); await b.tap('保存修改'); await k.open('admin/AdmFeatures.html?clean=1'); await k.tap('签到', { in: 'main' }); await k.tap('保存修改'); await yes(k, '保存'); await b.p.bringToFront(); await yes(b, '保存'); ok((await dlg(b)).includes('已关闭'), '没说已经关了：' + await dlg(b)); await yes(b, AGAIN); eq(await js(b, () => [Feat.get('checkin'), Sign.rule().bonus[1][1]].join()), 'false,99', '结果');
});

const same = async (k, want, m) => { eq(await screen(k), want, m + '：屏幕'); await k.tap('保存修改'); const t = await dlg(k); for (const x of want.split(' ')) { const [d, y] = x.split(':'); ok(t.includes('连续 ' + d + ' 天 ' + y + ' 元'), m + '：确认框没有 ' + x + '：' + t); } await yes(k, '保存'); eq(await saved(k), want, m + '：保存的'); eq(await screen(k), want, m + '：保存后的屏幕'); await k.p.reload(); await k.wait(100); eq(await screen(k), want, m + '：刷新后'); };
test('七轮02 去掉第一档、中间一档、去掉后再加：屏幕、确认框、保存、刷新都一样', WEB, async k => {
  await k.as('sup'); await k.open(CK); await k.tap('加一档连续奖励'); await set(k, M, 1, '0.96'); await set(k, M, 2, '1.28'); await del(k, 0); await same(k, '7:0.96 14:1.28', '去掉第一档'); ok((await logs(k))[0].includes('连续 3 天：去掉'), '日志没写去掉');
  await k.tap('加一档连续奖励'); await set(k, M, 0, '0.90'); await set(k, M, 1, '1.20'); await set(k, M, 2, '2.10'); await del(k, 1); await same(k, '7:0.90 21:2.10', '去掉中间一档'); await set(k, M, 1, '2.20'); await del(k, 0); await k.tap('加一档连续奖励'); await set(k, M, 1, '3.30'); await set(k, D, 0, '20'); await same(k, '20:2.20 28:3.30', '去掉后再加'); await k.tap('加一档连续奖励'); await del(k, 2); eq(await k.p.getByRole('button', { name: '保存修改' }).getAttribute('aria-disabled'), 'true', '加了又去掉还算修改'); const p = await tab(k, APP); await p.open('app/CheckIn.html?clean=1'); eq(await js(p, () => [Sign.amt(20), Sign.amt(28), Sign.amt(7)].join()), '220,330,10', 'App');
});
test('七轮02 填到一半：输入原样留着，去掉那一档后提示也没了，别的草稿不变', WEB, async k => {
  await k.as('sup'); await k.open(CK); await cell(k, M, 0).fill(''); await cell(k, M, 0).pressSequentially('0.', { delay: 5 }); await set(k, M, 1, '0.9'); eq(await screen(k), '3:0. 7:0.9', '输入被改了'); await k.tap('保存修改'); ok(await k.has('奖励要在 0.01 到 100 元之间'), '没拦住'); await gone(k); await del(k, 0); ok(!(await k.has('奖励要在')), '提示还在'); eq(await screen(k), '7:0.9', '草稿串了'); await set(k, D, 0, ''); await k.tap('保存修改'); ok(await k.has('连续天数要大于 1'), '天数没拦住'); await set(k, D, 0, '7'); await k.tap('保存修改'); await yes(k, '再看看'); eq(await screen(k), '7:0.9', '取消后草稿没了'); eq(await rule(k), '[[3,20],[7,88]]', '取消却保存了'); await save(k); eq(await rule(k), '[[7,90]]', '保存');
  await cell(k, M, 0).fill(''); await cell(k, M, 0).pressSequentially('0.90', { delay: 5 }); eq(await screen(k), '7:0.90', '重新输一遍'); eq(await k.p.getByRole('button', { name: '保存修改' }).getAttribute('aria-disabled'), 'true', '改回原样还算修改');
});

/* ---------- 功能开关和品牌 ---------- */
const FT = 'admin/AdmFeatures.html?clean=1', look = k => js(k, () => { Page.store.load(); return [Page.store.get('appName', ''), Page.store.get('brand', ''), Feat.get('seen'), Feat.get('videoMax')].join(); }), nm = (k, v) => k.fill('应用名称', v), keep = async k => { await k.tap('保存修改'); await yes(k, '保存'); await gone(k); };
const pairs = async (k, deaf, mine, his) => { await k.as('sup'); const b = await tab(k, null, deaf); await b.open(FT); await mine(b); await k.open(FT); await his(k); await keep(k); await front(b); return b; };
for (const [name, deaf] of TWO) {
  test('七轮03 只改开关：别处改的名称和主色还在（' + name + '）', WEB, async k => { const b = await pairs(k, deaf, b => b.tap('群消息已读未读'), async a => { await nm(a, '演示版本甲'); await a.tap('主色：孔雀绿'); }); await b.tap('保存修改'); const t = await dlg(b); ok(t.includes('群消息已读未读') && !t.includes('应用名称') && !t.includes('主色'), '确认框多列了：' + t); await yes(b, '保存'); eq(await look(b), '演示版本甲,teal,false,500', '保存后'); await b.p.reload(); await b.wait(100); eq(await b.p.getByLabel('应用名称').inputValue(), '演示版本甲', '名称'); eq(await b.p.getByRole('button', { name: '主色：孔雀绿' }).getAttribute('aria-pressed'), 'true', '主色'); eq(await b.p.getByRole('switch', { name: '群消息已读未读' }).getAttribute('aria-checked'), 'false', '开关'); eq(await js(b, () => document.documentElement.getAttribute('data-brand')), 'teal', '界面主色'); });
  test('七轮03 只改名称、只改主色：别处改的开关和另一项还在（' + name + '）', WEB, async k => { let b = await pairs(k, deaf, b => nm(b, '演示版本乙'), async a => { await a.tap('主色：藤紫'); await a.tap('群消息已读未读'); }); await keep(b); eq(await look(b), '演示版本乙,violet,false,500', '只改名称'); await b.tap('主色：孔雀绿'); await front(k); await nm(k, '演示版本丙'); await k.fill('单个视频最大', '300'); await keep(k); await front(b); await keep(b); eq(await look(b), '演示版本丙,teal,false,300', '只改主色'); const l = await logs(b); eq(l.length, 4, '日志'); ok(l[0] === '主色：藤紫 → 孔雀绿', '日志多记了：' + l[0]); });
}
test('七轮03 名称、主色、视频上限两边都改：先核对，确认后以自己的为准，其他不动', WEB, async k => {
  const b = await pairs(k, DEAF, async b => { await nm(b, '演示版本乙'); await b.tap('主色：藤紫'); await b.fill('单个视频最大', '200'); }, async a => { await nm(a, '演示版本甲'); await a.tap('主色：孔雀绿'); await a.fill('单个视频最大', '300'); await a.tap('群消息已读未读'); }); await b.tap('保存修改'); await yes(b, '保存'); const t = await dlg(b); for (const x of ['演示版本甲', '演示版本乙', '孔雀绿', '藤紫', '300 MB', '200 MB', '500 MB', '两边都改了']) ok(t.includes(x), '没列出 ' + x + '：' + t); eq(await look(b), '演示版本甲,teal,false,300', '没核对就写了'); await yes(b, '再看看'); ok(await b.has('刚刚在别处改过'), '页面没说明'); eq(await b.p.getByLabel('应用名称').inputValue(), '演示版本乙', '草稿没了'); await b.tap('保存修改'); await yes(b, '保存'); eq(await look(b), '演示版本乙,violet,false,200', '确认后');
});
test('七轮03 取消不保存；放弃修改按最新的；两边改成一样不重复存', WEB, async k => {
  const b = await pairs(k, null, b => nm(b, '演示版本乙'), a => nm(a, '演示版本甲')); await b.tap('保存修改'); await yes(b, '再看看'); eq(await look(b), '演示版本甲,,true,500', '取消却保存了'); await b.tap('放弃我的修改'); eq(await b.p.getByLabel('应用名称').inputValue(), '演示版本甲', '没换成最新'); await nm(b, '演示版本丙'); await front(k); await nm(k, '演示版本丙'); await keep(k); await front(b); await b.tap('保存修改'); await gone(b); ok(await b.has('没有修改'), '又存了一次'); await b.tap('群消息已读未读'); await b.tap('群消息已读未读'); eq(await b.p.getByRole('button', { name: '保存修改' }).getAttribute('aria-disabled'), 'true', '来回切还算修改');
});
test('七轮03 改了签到开关、确认前换成客服：整次不保存', WEB, async k => {
  await k.as('sup'); const b = await tab(k, null, DEAF); await b.open(FT); await b.tap('签到', { in: 'main' }); await nm(b, '演示版本乙'); await b.tap('保存修改'); await k.as('cs'); await b.p.bringToFront(); await yes(b, '保存'); ok((await dlg(b)).includes('没有这项权限'), '没拦住'); eq(await js(b, () => [Feat.get('checkin'), Page.store.get('appName', '')].join()), 'true,', '写进去了'); eq((await logs(b)).length, 0, '写了日志');
});
