// 第十三轮复审：到了停用时间以后后台怎么写；保存停用前，受影响的充值单变了要重新核对；已有的和提案分开写
const { test, eq, ok, APP, WEB } = require('../test.js');
const { undo, tab, DLG, js, front, DEAF, TWO, ST, CAP, field, put, press, save, orders, E, TOP, say, has, sent, start, choose, pass, yes, reject, bal, sw } = require('../topup-kit.js');
const T1 = '2026-12-28T20:00', logs = k => js(k, () => { Page.store.load(); return Adm.logs().map(r => r.c); }), hint = async (k, w) => (await k.text()).split('\n').find(s => s.startsWith(w)) || '';
const up = k => js(k, () => [TopUp.on(), TopUp.halt()].join()), due = k => js(k, () => TopUp.S.set('params', { ...TopUp.S.get('params', {}), due: '1' }));
const plan = async (a, t) => { await front(a); await field(a, '充值').selectOption('定时停用'); await a.wait(30); await field(a, '几点停用充值').fill(t); await a.wait(30); await save(a); };
/* 直接开一单：new 传了截图没提交，wait 已提交 */
const mk = (k, fen, st = 'new') => js(k, async ([fen, st]) => { const { o } = await TopUp.make(fen); await TopUp.pic(o.id); if (st === 'wait') await TopUp.submit(o.id); return o.id; }, [fen, st]);
const REST = (n, m) => '还没提交的 ' + n + ' 笔停在原处，不作废；等核对的 ' + m + ' 笔照常核对';

/* ---------- 01 到时间以后 ---------- */
for (const [name, e] of Object.entries(E)) test('十三轮01 ' + name + '：定时停用到时间前、到时间后、刷新、换品牌、改下一次、恢复，后台和用户看到的一致', e.size, async k => {
  await k.as('sup'); const a = await tab(k), p = await tab(k, e.size); await a.open('admin/AdmSettings.html?g=all'); await plan(a, T1);
  const see = async (on, now, m) => { await front(a); const h = await hint(a, '现在：'); ok(h.includes(now) && h.includes('能提现') && h.includes('已经提交的充值照常核对'), m + ' 后台：' + h); eq(await hint(a, '保存以后：'), '', m + ' 没改也有预览'); eq((await up(a)).split(',')[0], String(on), m + ' 判断'); await e.open(p); eq(await p.p.getByText('下一步', { exact: true }).locator('visible=true').count() > 0, on, m + ' 能不能填'); if (!on) await has(p, '现在不能充值', m); eq(await up(p), await up(a), m + ' 两端判断'); };
  await see(true, '能充值，到 12-28 20:00 停用（北京时间）', '到时间前'); await front(a); await a.tap('演示'); await a.tap('到时间了'); await a.tap('收起'); await see(false, '充值已停用（12-28 20:00 到了停用时间）', '到时间后'); await a.p.reload(); await a.wait(100); await see(false, '充值已停用', '刷新后'); ok(!(await hint(a, '现在：')).includes('能充值'), '还说能充值');
  await js(a, () => Page.sample.set('b')); await a.wait(120); await see(true, '现在：能充值。', '乙'); await js(a, () => Page.sample.set('')); await a.wait(120); await see(false, '充值已停用', '切回甲');
  await plan(a, '2026-12-29T09:00'); await see(true, '能充值，到 12-29 09:00 停用', '改了下一次'); await due(a); await a.p.reload(); await a.wait(100); await see(false, '充值已停用（12-29 09:00 到了停用时间）', '又到了'); await sw(a, '开启'); await see(true, '现在：能充值。', '恢复'); eq((await logs(a)).length, 3, '保存了三次，日志');
});
test('十三轮01 已保存的和没保存的分开写：到时间后改成开启、改下一次，保存前「现在」还是已停用', WEB, async k => {
  await k.as('sup'); await k.open(ST); await plan(k, T1); await due(k); await k.p.reload(); await k.wait(100); const now = async m => ok((await hint(k, '现在：')).startsWith('现在：充值已停用（12-28 20:00'), m);
  await field(k, '充值').selectOption('开启'); await k.wait(30); await now('改成开启'); ok((await hint(k, '保存以后：')).startsWith('保存以后：能充值。'), '预览开启'); eq(await up(k), 'false,due', '没保存就生效'); await press(k, '保存修改'); await has(k, '保存后马上恢复充值，还没提交的 0 笔可以接着提交', '恢复的说明'); await press(k, '再看看');
  await field(k, '充值').selectOption('停用'); await k.wait(30); await now('改成停用'); ok((await hint(k, '保存以后：')).startsWith('保存以后：不能充值。'), '预览停用'); await press(k, '保存修改'); await has(k, '充值现在就停着，保存后一直停用', '一直停用的说明'); await press(k, '再看看');
  await field(k, '充值').selectOption('定时停用'); await k.wait(30); eq(await hint(k, '保存以后：'), '', '改回来还有预览'); await field(k, '几点停用充值').fill('2026-12-28T19:00'); await press(k, '保存修改'); await has(k, '示例里现在是 12-28 20:00', '比已经到的时间早'); await field(k, '几点停用充值').fill('2026-12-30T20:00'); await k.wait(30); await now('改下一次'); ok((await hint(k, '保存以后：')).startsWith('保存以后：能充值，到 12-30 20:00 停用'), '预览下一次'); await press(k, '保存修改'); await has(k, '保存后马上恢复充值，到 12-30 20:00 再停用', '下一次的说明'); await press(k, '保存'); eq(await up(k), 'true,', '保存后');
});
test('十三轮01 到时间以后改别的参数照常能保存，充值还是停着；零钱总开关关着时以总开关为准，恢复后还是已停用', WEB, async k => {
  await k.as('sup'); await k.open(ST); await plan(k, T1); await due(k); await k.p.reload(); await k.wait(100); await put(k, '财务工作时间', '示例时间'); await save(k); eq(await up(k), 'false,due', '改别的以后'); await field(k, '零钱功能').selectOption('关闭'); await k.wait(30); await save(k); eq(await up(k), 'false,wallet', '总开关'); let h = await hint(k, '现在：'); ok(h.includes('零钱关着，充值、提现都不能用') && !h.includes('能提现，'), '总开关关着：' + h);
  await field(k, '零钱功能').selectOption('开启'); await press(k, '保存修改'); await has(k, '保存后零钱恢复。充值还是停用的', '恢复总开关'); await press(k, '保存'); eq(await up(k), 'false,due', '恢复总开关后'); await js(k, () => Feat.set('wallet', false)); await k.p.reload(); await k.wait(100); h = await hint(k, '现在：'); ok(h.includes('要两处都打开'), '功能开关里关着：' + h); await field(k, '充值').selectOption('开启'); await press(k, '保存修改'); await has(k, '保存后充值、提现还是不能用', '两处没都开'); await press(k, '保存'); eq(await up(k), 'false,wallet', '不会因此恢复');
});

/* ---------- 02 确认停用时，单子变了 ---------- */
/* 每种变化：开始有哪几单，做什么，之后是几笔 */
const MOVE = {
  新开一笔: { from: [], go: p => mk(p, 30000), n: [0, 0], m: [1, 0] },
  草稿提交了: { from: ['new'], go: (p, [x]) => js(p, id => TopUp.submit(id), x), n: [1, 0], m: [0, 1] },
  等核对的存入了: { from: ['wait'], go: (p, [x]) => js(p, async id => { const w = Adm.id(); Adm.set('fin'); const r = await Todo.end(Todo.rows().find(r => r.id === id), { st: 'ok', real: 30000, no: 'SIM-A' }); Adm.set(w); if (r && r.no) throw Error(r.no); }, x), n: [0, 1], m: [0, 0], log: 1 },
  等核对的驳回了: { from: ['wait'], go: (p, [x]) => js(p, async id => { const w = Adm.id(); Adm.set('fin'); const r = await Todo.end(Todo.rows().find(r => r.id === id), { st: 'rej', why: '示例原因' }); Adm.set(w); if (r && r.no) throw Error(r.no); }, x), n: [0, 1], m: [0, 0], log: 1 },
  等核对的撤回了: { from: ['wait'], go: (p, [x]) => js(p, id => TopUp.cancel(id), x), n: [0, 1], m: [0, 0] }
};
const begin = async (k, from, init, val = '停用') => { await k.as('sup'); const p = await tab(k), a = await tab(k, null, init); await p.open(TOP); const ids = []; for (const st of from) ids.push(await mk(p, 30000, st)); await a.open(ST); await field(a, '充值').selectOption(val); await a.wait(30); await press(a, '保存修改'); return { p, a, ids }; };
for (const [name, c] of Object.entries(MOVE)) for (const [how, init] of TWO) test('十三轮02 确认停用时' + name + '：' + (init ? '先不保存，写出变化，再确认一次才停' : '笔数跟着变，直接就能保存') + '（' + how + '）', WEB, async k => {
  const { p, a, ids } = await begin(k, c.from, init); await has(a, REST(...c.n), '打开时'); await c.go(p, ids); const was = JSON.stringify(await orders(p)), money = await bal(p); await front(a); await has(a, REST(...(init ? c.n : c.m)), '变了以后'); await press(a, '保存');
  if (init) {
    eq(await up(a), 'true,', '没核对就停了'); eq((await logs(a)).length, c.log || 0, '没保存却记了日志'); for (const s of ['请再核对一遍', '受影响的单子有变化', '这次还没有保存', REST(...c.m), '开启 → 停用']) await has(a, s, '重新核对'); for (const [i, t] of ['还没提交的', '等核对的'].entries()) eq((await say(a)).includes(t + ' ' + c.n[i] + ' 笔 → ' + c.m[i] + ' 笔'), c.n[i] !== c.m[i], t + ' 的变化'); await press(a, '核对过了，保存');
  }
  eq(await a.p.locator(DLG).count(), 0, '弹窗没关'); eq(await up(a), 'false,stop', '停用'); const l = await logs(a); eq(l.length, 1 + (c.log || 0), '日志条数'); eq(l[0][4], '充值：开启 → 停用。结果：成功', '日志'); eq(JSON.stringify(await orders(p)), was, '单子变了'); eq(await bal(p), money, '余额变了');
});
test('十三轮02 笔数没变就不再打断：撤掉一笔又新开一笔、草稿改了金额；乙的单子和 5 笔固定示例不算（没收到通知）', WEB, async k => {
  const { p, a, ids } = await begin(k, ['new'], DEAF); await has(a, REST(1, 0), '只数真的单子'); eq(await js(p, () => Todo.rows().length), 5, '固定示例'); await js(p, id => TopUp.cancel(id), ids[0]); const y = await mk(p, 20000); await js(p, async id => { await TopUp.make(10000, id); }, y); await js(p, async () => { Page.sample.set('b'); }); await p.wait(120); await mk(p, 50000); await js(p, () => Page.sample.set('')); await p.wait(120); eq((await orders(p)).map(o => o.st).join(), 'off,void,new', '甲的单子');
  await front(a); await press(a, '保存'); eq(await a.p.locator(DLG).count(), 0, '还要再确认'); eq(await up(a), 'false,stop', '停用'); eq((await logs(a)).length, 1, '日志');
});
test('十三轮02 核对的时候又变了：再核对一遍，直到看到的是最新的；只记一次（没收到通知）', WEB, async k => {
  const { p, a } = await begin(k, [], DEAF); for (const n of [1, 2]) { await mk(p, n * 10000); await front(a); await press(a, n > 1 ? '核对过了，保存' : '保存'); await has(a, REST(n, 0), '第 ' + n + ' 次'); await has(a, '还没提交的 ' + (n - 1) + ' 笔 → ' + n + ' 笔', '变化'); eq(await up(a), 'true,', '停了'); eq((await logs(a)).length, 0, '日志'); }
  await press(a, '核对过了，保存'); eq(await up(a), 'false,stop', '停用'); eq((await logs(a)).length, 1, '日志'); eq((await orders(a)).map(o => o.st).join(), 'new,new', '草稿');
});
test('十三轮02 重新核对时点「再看看」：什么都没存，改的还在，再打开就是最新的；保存失败后重试也重新核对（没收到通知）', WEB, async k => {
  const { p, a } = await begin(k, [], DEAF); await mk(p, 30000); await front(a); await press(a, '保存'); await press(a, '再看看'); eq(await a.p.locator(DLG).count(), 0, '没关'); eq([await up(a), (await logs(a)).length].join(), 'true,,0', '取消后'); eq(await field(a, '充值').inputValue(), '停用', '改的没了');
  await js(a, () => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('满了', 'QuotaExceededError'); }; }); await press(a, '保存修改'); await has(a, REST(1, 0), '再打开'); ok(!(await say(a)).includes('请再核对'), '新打开的还在说变了'); await press(a, '保存'); await has(a, '没有保存成功', '存不进去'); await js(a, () => { Storage.prototype.setItem = window.real; }); await mk(p, 20000); await front(a); await press(a, '重试'); await has(a, REST(2, 0), '重试时又变了'); eq([await up(a), (await logs(a)).length].join(), 'true,,0', '重试时'); await press(a, '核对过了，保存'); eq([await up(a), (await logs(a)).length].join(), 'false,stop,1', '最后');
});
test('十三轮02 重新核对时换成了客服：不保存，充值照常，草稿还在，只记一条被拒绝（没收到通知）', WEB, async k => {
  const { p, a } = await begin(k, [], DEAF); await mk(p, 30000); await front(a); await press(a, '保存'); await has(a, '请再核对一遍', '变了'); await js(p, () => Adm.set('cs')); await front(a); await press(a, '核对过了，保存'); await has(a, '没有这项权限', '身份'); eq(await up(a), 'true,', '停了'); const l = await logs(a); eq(l.length, 1, '日志'); ok(l[0][4].includes('没有权限，没有改动'), l[0][4]); eq((await orders(a)).map(o => o.st).join(), 'new', '草稿');
});
for (const [name, f, v, said] of [['定时停用', '充值', '定时停用', '到时' + REST(1, 0)], ['关闭零钱', '零钱功能', '关闭', '充值、提现都停'], ['恢复充值', '充值', '开启', '还没提交的 1 笔可以接着提交']]) test('十三轮02 ' + name + '也一样：确认时草稿多了一笔，先重新核对（没收到通知）', WEB, async k => {
  await k.as('sup'); const p = await tab(k), a = await tab(k, null, DEAF); await p.open(TOP); if (v === '开启') await mk(p, 30000).then(() => js(p, () => TopUp.S.set('params', { recharge: '停用' }))); await a.open(ST); await field(a, f).selectOption(v); await a.wait(30); await press(a, '保存修改');
  if (v === '开启') { await has(a, said, '打开时'); await js(p, () => TopUp.cancel(TopUp.all()[0].id)); } else await mk(p, 30000); await front(a); await press(a, '保存'); await has(a, '请再核对一遍', '没有重新核对'); await has(a, v === '开启' ? '还没提交的 0 笔可以接着提交' : said, '最新的'); eq((await logs(a)).length, 0, '日志'); await press(a, '核对过了，保存'); eq((await logs(a)).length, 1, '日志'); eq(await up(a), { 定时停用: 'true,', 关闭: 'false,wallet', 开启: 'true,' }[v], '结果');
});
test('十三轮02 只改别的参数、只改上限：来了新单子也不打断（没收到通知）', WEB, async k => {
  await k.as('sup'); const p = await tab(k), a = await tab(k, null, DEAF); await p.open(TOP); await a.open(ST); for (const [f, v] of [['财务工作时间', '示例时间'], [CAP, '20000']]) { await put(a, f, v); await press(a, '保存修改'); await mk(p, 30000); await front(a); await press(a, '保存'); eq(await a.p.locator(DLG).count(), 0, f + ' 还要再确认'); } eq(await js(a, () => [TopUp.hours(), TopUp.capText()].join()), '示例时间,20000', '保存');
});

/* ---------- 03 已有的和提案分开 ---------- */
test('十三轮03 App 进度页默认没有「撤回」，写明不要再转、找客服；打开设计提案才有', APP, async k => {
  await sent(k, E.App, '300'); await has(k, '不要再转一次', '说明'); await has(k, '找客服', '客服'); eq(await k.p.getByText('撤回这次充值').locator('visible=true').count(), 0, '默认就有撤回'); await undo(k); await k.tap('撤回', { wait: 150 }); eq((await orders(k))[0].st, 'off', '提案里能撤回');
});
test('十三轮03 驳回不写成自动退款；没有「已原路退回」这个原因；差额提示先留着待核对', WEB, async k => {
  await k.as('fin'); const p = await tab(k, APP), x = await sent(p, E.App, '300'), a = await tab(k); await a.open(TOP); await choose(a, x); await pass(a, 'SIM-A', '299.50'); for (const s of ['先留着', '驳回不会自动退款', '联系客服']) await has(a, s, '差额提示'); await reject(a); const t = await a.p.locator(DLG).last().innerText(); ok(t.includes('驳回不会自动退款'), '弹窗：' + t); ok(!t.includes('原路退回') && !t.includes('退回原卡'), '还写着退回');
});
test('十三轮03 权限说明：普通超级管理员本来就能改入口，普通管理员不能；定时停用和上限写明现有系统没有；演示身份的权限不变', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmAdmins.html?clean=1'); await k.tap('权限说明'); const row = async t => (await k.p.locator('tr', { hasText: t }).innerText()).split(/\s*\t\s*|\n+/).filter(Boolean); eq((await row('开关零钱、充值、提现入口')).slice(1, 4).join(), '可以,可以,不可以', '入口'); eq(await k.p.locator('tr', { hasText: '定时停用充值' }).count(), 0, '没定的不放在页面上');
  await k.open(ST); ok((await k.p.locator('.k-set', { hasText: '单笔充值最多' }).innerText()).includes('演示'), '上限没写演示'); ok((await k.p.locator('.k-set', { hasText: '示例品牌甲的充值' }).innerText()).includes('演示'), '定时停用没写演示'); await field(k, '充值').selectOption('定时停用'); await k.wait(30); for (const s of ['北京时间', '至少提前 24 小时']) await has(k, s, '定时停用'); eq(await field(k, '几点停用充值').inputValue(), '2026-12-29T18:00', '默认时间'); eq(await js(k, () => ['sup', 'fin', 'acc', 'cs', 'ops'].map(w => { Adm.set(w); return +Adm.can('entry') + '' + +Adm.can('topup'); }).join()), '10,01,01,00,00', '身份权限');
});
