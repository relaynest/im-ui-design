// 第十六轮第二批：六类入口、准确联动、人工充值、审核接着打款、关联记录直达
const { test, ok, eq, WEB, APP } = require('../test.js');
const { tab, DLG, js, front, txt, DEAF, has } = require('../topup-kit.js');
const A = 'admin/', as = (k, w) => js(k, w => Adm.set(w), w), go = async (k, w, u) => { await k.open(A + 'AdmHome.html'); await as(k, w); await k.open(A + u); };
const panel = k => k.p.locator('.adm-side').last(), row = (k, t) => k.p.locator('tbody tr', { hasText: t }).first(), dlg = k => k.p.locator(DLG).last(), main = k => k.p.locator('main').innerText();
const nav = k => js(k, () => { document.querySelectorAll('.adm-rest[aria-expanded=false]').forEach(b => b.click()); return new Promise(y => setTimeout(() => y([...document.querySelectorAll('.adm-links a')].filter(a => a.offsetParent).map(a => a.getAttribute('href').replace('.html', ''))), 60)); });
const bal = (k, u) => js(k, u => Dir.user(u).bal, u), rg = k => js(k, () => { Page.store.load(); return Rech.all().map(r => [r.u, r.fen, r.ref].join(' ')).join('|'); }), logs = (k, w) => js(k, w => { Page.store.load(); return Adm.logs().filter(l => l.c[2] === w).length; }, w);
const money = async (k, amt, ref) => { await k.fill('充多少（元）', amt); await k.fill('银行流水号', ref); await k.tap('充值'); };

/* ---------- U1 首页和菜单 ---------- */
const WHO = { cs: '客服', fin: '财务主管', acc: '财务', ops: '运营', sup: '系统管理员' };
for (const w in WHO) test('十六轮U1 ' + WHO[w] + '：菜单每一项都打得开，首页每一条待办点进去都能办', WEB, async k => {
  await go(k, w, 'AdmHome.html?clean=1'); const N = await nav(k), W = await js(k, () => [...document.querySelectorAll('.adm-work a')].map(a => [a.innerText.replace(/\s+/g, ' '), a.getAttribute('href')])); ok(N.length > 2, '菜单太少');
  ok(await k.has('在线人数') && await k.has('今日新增') && await k.has('等你处理'), '首页缺内容'); eq(await k.p.locator('main svg.k-chart, main canvas').count(), 0, '首页有统计图');
  for (const f of N) { await k.open(A + f + '.html?clean=1'); ok(!(await k.has('没有权限看这一页')), f + ' 在菜单里却打不开'); }
  for (const [t, h] of W) { await k.open(A + h); ok(!(await k.has('这一页只能看')), '「' + t + '」自己办不了'); ok(!(await k.has('没有找到')) && !(await k.has('没有指明')), '「' + t + '」没有定位到记录'); }
  if (w === 'cs') ok(!N.some(f => /Topup|Withdraw|Recharge|Adjust|Funds/.test(f)) && !W.some(x => /充值待|提现/.test(x[0])), '客服还看到资金入口'); if (w === 'ops') ok(!N.some(f => /Topup|Withdraw|Feedback|Kyc/.test(f)), '运营看到别人的事');
});
test('十六轮U1 原来的每一个后台功能，至少有一个有权限的岗位能从菜单进去', WEB, async k => {
  const all = new Set(); for (const s of ['', 'b']) for (const w in WHO) { await k.open(A + 'AdmHome.html?clean=1'); await js(k, ([s, w]) => { Page.sample.set(s); Adm.set(w); Feat.set('proposal', true); }, [s, w]); await k.open(A + 'AdmHome.html?clean=1&proposal=1'); (await nav(k)).forEach(f => all.add(f)); }
  const OLD = 'AdmHome AdmUsers AdmImport AdmKyc AdmFeedback AdmReports AdmBans AdmAudit AdmMoments AdmGroups AdmFriend AdmWords AdmTopup AdmWithdraw AdmTrades AdmAdjust AdmFreeze AdmFunds AdmAccounts AdmPackets AdmLimits AdmRisk AdmNotice AdmInvite AdmCheckin AdmApps AdmVersion AdmServices AdmHealth AdmLines AdmSettings AdmFeatures AdmAdmins AdmRoles AdmLogs AdmRecharge AdmStats'.split(' '); eq(OLD.filter(f => !all.has(f)).join(), '', '找不到入口的功能');
});
test('十六轮U1 首页搜索：客服查用户和群，不出订单；财务查用户和订单，不出群和手机号', WEB, async k => {
  await go(k, 'cs', 'AdmHome.html?clean=1'); const q = v => k.p.locator('main .k-search input').first().fill(v).then(() => k.wait(60)); await q('6604'); ok((await main(k)).includes('苏念'), '手机尾号查不到人'); await q('花友会'); ok((await main(k)).includes('80231157'), '群名查不到'); await q('TX2026'); ok(!/TX2026\d/.test(await main(k)) && !(await main(k)).includes('订单（'), '客服看到了订单'); ok(await k.has('订单由财务和系统管理员查'), '没说明');
  await go(k, 'fin', 'AdmHome.html?clean=1'); await q('6604'); ok(!(await main(k)).includes('苏念'), '财务用手机号查到了人'); await q('花友会'); ok(!(await main(k)).includes('80231157'), '财务查到了群'); await q('TX20261227223814052'); await k.p.locator('.adm-hits a', { hasText: 'TX20261227223814052' }).click(); await k.wait(150); ok((await main(k)).includes('高手张') && (await main(k)).includes('9,800.00'), '没有打开那一单');
});

/* ---------- U2 准确联动 ---------- */
test('十六轮U2 每个用户、群、订单打开的都是它自己；同名的两个人不会混', WEB, async k => {
  await go(k, 'sup', 'AdmUsers.html?clean=1'); const U = await js(k, () => Dir.users().map(u => [u.id, u.n])), G = await js(k, () => Dir.groups().map(g => [g.id, g.n])), O = await js(k, () => Ord.all().map(o => [o.id, K.yuan(o.fen)]));
  ok(U.length > 20 && G.length > 8 && O.length > 20, '示例太少'); eq(U.filter(u => u[1] === '安然').length, 2, '没有同名示例'); eq(new Set(U.map(u => u[0])).size, U.length, '账号重复');
  for (const [id, n] of U) { await k.open(A + 'AdmUser.html?id=' + encodeURIComponent(id)); const t = await k.p.locator('.adm-top').first().innerText(); ok(t.includes(id) && t.includes(n), id + ' 打开的是 ' + t); }
  for (const [id, n] of G) { await k.open(A + 'AdmGroup.html?id=' + id); const t = await k.p.locator('.adm-top').first().innerText(); ok(t.includes(id) && t.includes(n), id + ' 打开的是 ' + t); }
  for (const [id, v] of O.slice(0, 30)) { await k.open(A + 'AdmTrade.html?id=' + id); const t = await main(k); ok(t.includes(id) && t.includes(v), id + ' 不对'); }
});
test('十六轮U2 没有这条、没带编号、来自另一个品牌：都写明，不拿别人顶替', WEB, async k => {
  await go(k, 'sup', 'AdmUser.html?id=meiyou'); for (const [f, n] of [['AdmUser', '用户'], ['AdmGroup', '群'], ['AdmTrade', '交易']]) for (const q of ['?id=meiyou', '', '?id=ningyuan_88&b=b']) { await k.open(A + f + '.html' + q); const t = await main(k); ok(/没有找到|没有指明|不是这个品牌/.test(t), f + q + ' 没有说明：' + t.slice(0, 80)); eq(await k.p.locator('.adm-top').count(), 0, f + q + ' 显示了别人的资料'); }
});
test('十六轮U2 列表里连查两个人：筛选、页码、滚动位置都在；进群再回来也在', [1366, 700], async k => {
  await go(k, 'cs', 'AdmUsers.html?clean=1'); await k.p.getByLabel('全部地区', { exact: true }).selectOption('中国'); await k.p.getByRole('button', { name: '第 2 页' }).click(); await k.wait(60); const first = await k.p.locator('tbody tr').first().innerText(), names = await js(k, () => [...document.querySelectorAll('tbody tr')].map(r => r.cells[0].innerText.split('\n')));
  for (const n of [names[0], names[2]]) { await row(k, n[1] || n[0]).getByRole('button', { name: '查看' }).click(); await k.wait(80); ok((await panel(k).innerText()).includes(n[1]), '详情不是 ' + n); eq(k.file().split('?')[0], 'AdmUsers.html', '离开了列表'); }
  await k.tap('关闭详情'); eq(await k.p.locator('tbody tr').first().innerText(), first, '关掉后列表变了');
  await k.p.getByLabel('全部地区', { exact: true }).selectOption(''); await k.p.getByRole('button', { name: '第 1 页' }).click(); await k.wait(40); await row(k, 'sunian').count() || await k.p.locator('main .k-search input').first().fill('sunian'); await k.wait(60); await row(k, 'sunian').getByRole('button', { name: '查看' }).click(); await k.wait(80); const g = panel(k).locator('.k-card', { hasText: '在哪些群' }).locator('a', { hasText: '花友会' }); await g.scrollIntoViewIfNeeded(); await k.wait(80); const at = () => js(k, () => scrollY + document.querySelector('.adm-in').scrollTop), y = await at(); ok(y > 0, '没有滚动，测不出来'); await g.click(); await k.wait(200); eq(k.file().split('?')[0], 'AdmGroups.html', '没到群聊'); await k.p.locator('.adm-back').click(); await k.wait(250); ok((await panel(k).innerText()).includes('sunian'), '回来不是苏念'); ok(Math.abs(await at() - y) < 40, '滚动位置没了');
});
test('十六轮U2 群里找到一个人单独禁言，不影响全群；全群禁言也不改个人；两种写得清楚', WEB, async k => {
  await go(k, 'cs', 'AdmGroups.html?id=80230427&clean=1'); const g = () => js(k, () => { const g = Dir.group('80230427'); return { st: g.st, m: g.mem.filter(m => m.mute).map(m => m.u).join() }; }), was = await g(); eq(was.st, '正常', '示例');
  await k.p.getByLabel('在这个群里找成员：昵称或账号').fill('anran_01'); await k.wait(60); eq(await panel(k).getByRole('button', { name: '禁言此人' }).count(), 1, '没有搜到一个人'); await panel(k).getByRole('button', { name: '禁言此人' }).click(); await k.wait(60); await dlg(k).locator('select').selectOption({ index: 1 }).catch(() => {}); ok((await dlg(k).innerText()).includes('安然') && /只|其他人/.test(await dlg(k).innerText()), '没写清只管谁'); await dlg(k).getByRole('button', { name: /禁言/ }).last().click(); await k.wait(120);
  let n = await g(); eq(n.st, '正常', '全群也被禁言了'); eq(n.m, [was.m, 'anran_01'].filter(Boolean).join(), '禁的不是他'); await k.p.locator('.adm-side').getByRole('button', { name: '全群禁言', exact: true }).click(); await k.wait(60); ok((await dlg(k).innerText()).includes('全群'), '没写全群'); await dlg(k).getByRole('button', { name: '全群禁言', exact: true }).click(); await k.wait(120); n = await g(); eq(n.st, '全群禁言', '没有生效'); eq(n.m, 'anran_01', '个人的禁言被改了');
});
test('十六轮U2 群内加好友权限：甲没有；乙分清这个群的设置和给个人的授权', WEB, async k => {
  await go(k, 'sup', 'AdmGroups.html?id=80230427&clean=1'); ok(!(await k.has('群内加好友权限')), '甲也有'); await js(k, () => Page.sample.set('b')); await k.open(A + 'AdmGroups.html?id=80230427&clean=1'); const t = await main(k); ok(t.includes('这个群的设置') && t.includes('给个人的授权'), '没有分开'); await as(k, 'cs'); await k.open(A + 'AdmGroups.html?id=80230427&clean=1'); ok(!(await main(k)).includes('给个人的授权'), '客服看到了授权');
});

/* ---------- U3 人工充值和充值审核 ---------- */
for (const from of ['用户详情', '菜单']) test('十六轮U3 从' + from + '进入人工充值：确认一次，结果、余额、流水都对', WEB, async k => {
  await go(k, 'acc', 'AdmUsers.html?id=sunian&clean=1'); const was = await bal(k, 'sunian'); if (from === '用户详情') await panel(k).getByText('人工充值', { exact: true }).click(); else { await k.p.locator('.adm-links a', { hasText: '人工充值' }).click(); await k.wait(150); await k.p.locator('main .k-search input').fill('苏念'); await k.wait(50); await k.p.locator('.adm-rows button, .adm-rows a').first().click(); } await k.wait(150);
  const t = await main(k); ok(t.includes('账号 sunian') && t.includes(K(was)), '没有带上账号和余额'); eq(await k.p.getByLabel('充多少（元）').inputValue(), '', '替人填了金额'); await money(k, '500', 'SIM-RG-01'); const d = await dlg(k).innerText(); ok(d.includes('苏念') && d.includes('500.00 元') && d.includes('sunian'), '没写给谁充多少'); eq(await bal(k, 'sunian'), was, '还没确认就变了'); await k.tap('确认充值 500.00 元'); eq(await k.p.locator(DLG).count(), 0, '还要再确认一次');
  ok(await k.has('已给 苏念 充 500.00 元') && await k.has('¥ ' + K(was + 50000)), '结果不对'); eq(await bal(k, 'sunian'), was + 50000, '余额'); eq(await rg(k), 'sunian 50000 SIM-RG-01', '记录'); eq(await logs(k, '人工充值'), 1, '日志'); await k.tap('查这笔流水', { wait: 200 }); ok((await main(k)).includes('SIM-RG-01') && (await main(k)).includes('许静'), '流水');
  await k.open(A + 'AdmRecharge.html'); await k.p.reload(); await k.wait(120); eq(await bal(k, 'sunian'), was + 50000, '刷新后又充了');
});
const K = f => (f / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
test('十六轮U3 同一个流水号、连点两下、两个窗口同时确认：都只入账一次', WEB, async k => {
  await go(k, 'fin', 'AdmRecharge.html?u=sunian&clean=1'); const was = await bal(k, 'sunian'); await money(k, '100', 'SIM-RG-02'); const b = dlg(k).getByRole('button', { name: /^确认充值/ }); await b.dblclick(); await k.wait(150); eq(await bal(k, 'sunian'), was + 10000, '连点两下');
  await k.open(A + 'AdmRecharge.html?u=sunian'); await money(k, '100', ' sim-rg-02 '); ok(await k.has('流水号已经用过'), '同一流水号没有拦住'); eq(await k.p.locator(DLG).count(), 0, '还弹了确认'); const c = await tab(k, WEB, DEAF); for (const t of [k, c]) { await t.open(A + 'AdmRecharge.html?u=xiaoyu_lin'); await money(t, '66', 'SIM-RG-03'); } const w2 = await bal(k, 'xiaoyu_lin'); await Promise.all([k, c].map(t => dlg(t).getByRole('button', { name: /^确认充值/ }).evaluate(e => e.click()))); await k.wait(400); await c.wait(100); eq(await js(k, () => { Page.store.load(); return Rech.all().filter(r => r.u === 'xiaoyu_lin').length; }), 1, '两个窗口都充上了'); await k.p.reload(); eq(await bal(k, 'xiaoyu_lin'), w2 + 6600, '余额');
});
test('十六轮U3 换人、切品牌、换了操作人：不会充到别人那里', WEB, async k => {
  await go(k, 'fin', 'AdmRecharge.html?u=sunian&clean=1'); await k.fill('充多少（元）', '88'); await k.fill('银行流水号', 'SIM-RG-04'); await k.tap('换人'); await k.p.locator('main .k-search input').fill('chenli.work'); await k.wait(50); await k.p.locator('.adm-rows button, .adm-rows a').first().click(); await k.wait(60); eq(await k.p.getByLabel('充多少（元）').inputValue() + await k.p.getByLabel('银行流水号').inputValue(), '', '上一个人的金额带过来了');
  await money(k, '88', 'SIM-RG-04'); const c = await tab(k); await c.open(A + 'AdmHome.html'); await as(c, 'acc'); await front(k); const n = await dlg(k).innerText(); ok(!n.includes('确认充值') && /许静|重新|换/.test(n), '换了人还能确认：' + n); await k.tap('知道了'); await as(k, 'fin'); await k.p.reload(); await k.wait(100);
  const x = await js(k, () => Rech.check({ rid: 'a', u: 'sunian', fen: 100, why: '银行转账', ref: 'Z', brand: 'b' })); ok(x.includes('品牌换了'), '跨品牌没拦：' + x); eq(await rg(k), '', '有入账');
});
test('十六轮U3 已有同样金额的充值申请：带到原单，不另开一笔；封号的不能充', WEB, async k => {
  await go(k, 'fin', 'AdmRecharge.html?u=xiaoyu_lin&clean=1'); ok(await k.has('1 笔充值申请在等核对'), '没有提醒'); await money(k, '300', 'SIM-RG-05'); ok(await k.has('不要另外充值'), '没有拦住'); eq(await k.p.locator(DLG).count(), 0, '弹了确认'); await k.tap('去原单核对', { wait: 200 }); const t = await main(k); eq(k.file().split('?')[0], 'AdmTopup.html', '没到充值审核'); ok(t.includes('¥ 300.00') && await k.p.locator('.adm-q button[aria-current=true]', { hasText: '林晓雨' }).count(), '没有定位到他的单'); await k.open(A + 'AdmRecharge.html?u=fuli_mei'); ok(await k.has('已经封号，不能充值'), '封号的还能充');
});
for (const [net, end, plus] of [['late', '已经充上', 7700], ['lost', '没有充上', 0]]) test('十六轮U3 结果没传回来（其实' + end + '）：先查清楚，不显示成功，也不能再充', WEB, async k => {
  await go(k, 'fin', 'AdmRecharge.html?u=sunian&clean=1'); const was = await bal(k, 'sunian'); await js(k, n => Page.now.setState({ net: n }), net); await money(k, '77', 'SIM-RG-06'); await k.tap('确认充值 77.00 元'); ok(await k.has('还不知道有没有充上') && !(await k.has('已给 苏念')), '显示成功了'); eq(await k.p.getByRole('button', { name: '充值', exact: true }).count(), 0, '还能再充'); await k.p.reload(); await k.wait(120); ok(await k.has('还不知道有没有充上'), '刷新后忘了'); const again = await js(k, () => Rech.run({ rid: 'new', u: 'laozhou', fen: 100, why: '其他', ref: '另一笔', brand: Page.sample.id() }, 'fin')); ok(again.no && again.no.includes('先查清楚'), '绕过去了');
  await k.tap('查结果'); ok(await k.has(net === 'late' ? '已给 苏念 充 77.00 元' : '上次没有充上'), '查出来不对'); eq(await bal(k, 'sunian'), was + plus, '余额'); if (net === 'lost') { eq(await k.p.getByLabel('充多少（元）').inputValue(), '77', '要重新填'); await k.tap('充值'); await k.tap('确认充值 77.00 元'); eq(await bal(k, 'sunian'), was + 7700, '查清后重新充'); }
});
test('十六轮U3 客服、运营、系统管理员直接打开也不能充；人工扣减在资金调整，不够不能扣', WEB, async k => {
  for (const w of ['cs', 'ops', 'sup']) { await go(k, w, 'AdmRecharge.html?u=sunian&clean=1'); eq(await k.p.locator('main input').count(), 0, WHO[w] + ' 能填'); ok(!(await k.has('¥ 500.00')), WHO[w] + ' 看到了余额'); const r = await js(k, w => Rech.run({ rid: 'x', u: 'sunian', fen: 100, why: '其他', ref: '测试', brand: Page.sample.id() }, w), w); ok(r.no, WHO[w] + ' 直接调用成功了'); await k.open(A + 'AdmUsers.html?id=sunian'); eq(await panel(k).getByText('人工充值', { exact: true }).count(), 0, WHO[w] + ' 有充值按钮'); }
  await go(k, 'acc', 'AdmAdjust.html?u=sunian&clean=1'); const was = await bal(k, 'sunian'); await k.fill('金额（元）', String(was / 100 + 1)); await k.fill('详细说明', '示例扣减说明'); await k.tap('确认调账'); ok(await k.has('不够扣'), '扣成负数'); await k.fill('金额（元）', '20'); await k.tap('确认调账'); await k.p.locator(DLG).last().getByRole('button', { name: '确认调账' }).click(); await k.wait(100); eq(await bal(k, 'sunian'), was - 2000, '没扣对人');
});
test('十六轮U3 充值审核：实收要自己填，正常单不出现差额提示，不一致才出现；确认写明存入多少', WEB, async k => {
  await go(k, 'acc', 'AdmTopup.html?clean=1'); eq(await k.p.getByLabel('银行实收（元）').inputValue(), '', '替人填了实收'); ok(!(await k.has('少了')) && !(await k.has('以前充值')), '一开始就展开了'); const t = await main(k); for (const x of ['申请充值', '付款人', '银行流水号', '银行实收（元）', '用户上传的转账截图']) ok(t.includes(x), '看不到 ' + x);
  await k.fill('银行流水号', 'B-16-1'); await k.fill('银行实收（元）', '499'); ok(await k.has('少了 1.00 元'), '差额没提示'); await k.fill('银行实收（元）', '500'); ok(!(await k.has('少了')), '改对后还在'); await k.p.locator('main input[type=checkbox]').first().check(); await k.tap('核对入账'); ok((await dlg(k).innerText()).includes('500.00 元'), '没写多少'); await k.tap('确认存入 500.00 元'); ok(await k.has('已处理：宁远，500 元') || await k.has('已处理：宁远，500.00 元'), '没有结果'); await k.fill('银行流水号', 'B-16-1'); ok(await k.has('流水号已经用过'), '重号没提示');
});

/* ---------- U4 审核完接着打款 ---------- */
const NY = '宁远', q = (k, n) => k.p.locator('.adm-q button', { hasText: n }).first().click().then(() => k.wait(60));
test('十六轮U4 审核通过后留在这一单，点一次打开同一单的打款，不会自动付款；也能接着审下一笔', WEB, async k => {
  await go(k, 'acc', 'AdmWithdraw.html?clean=1'); await q(k, NY); const id = await js(k, () => Page.now.state.k || Payout.all().find(r => r.mine || r.n === '宁远').id); await k.tap('审核通过'); const t = await main(k); ok(t.includes('已通过：宁远') && t.includes('500.00') && t.includes(id) && t.includes('钱还没有转'), '没有保留结果'); eq(await js(k, i => Payout.find(i).st, id), 'p', '状态'); eq(await k.p.getByRole('button', { name: '办理这笔打款' }).count() + await k.p.getByRole('button', { name: '审核下一笔' }).count(), 2, '没有两个去向');
  await k.tap('办理这笔打款'); ok((await main(k)).includes(id) && await k.has('第二步：打款'), '不是同一单'); eq(await js(k, i => Payout.find(i).st, id), 'p', '点一下就付款了'); eq(await k.p.getByLabel('付款流水号', { exact: true }).inputValue(), '', '替人填了流水号'); eq(await logs(k, '确认打款'), 0, '记了打款');
  await k.p.locator('.po-tabs button').filter({ hasText: '待审核' }).click(); await k.wait(50); await q(k, '林晓雨'); await k.tap('审核通过'); await k.tap('审核下一笔'); ok(await k.has('第一步：审核') && !(await k.has('已通过：')), '没到下一笔'); eq(await js(k, () => Payout.all().filter(r => r.st === 'p').length), 4, '多办了');
});
test('十六轮U4 刚审核完就换成客服：两个去向都没有；结果待查的只能先查', WEB, async k => {
  await go(k, 'fin', 'AdmWithdraw.html?clean=1'); await q(k, NY); await k.tap('审核通过'); await as(k, 'cs'); await js(k, () => Page.now.forceUpdate()); await k.wait(80); eq(await k.p.getByRole('button', { name: '办理这笔打款' }).count(), 0, '客服还能去打款'); await as(k, 'fin'); await js(k, () => Page.now.forceUpdate()); await k.wait(80); await k.tap('办理这笔打款'); await k.fill('付款流水号', 'SIM-U4'); await k.tap('上传付款回单'); await k.tap('已经转好，确认打款'); await js(k, () => Page.now.setState({ net: 'lost' })); await k.tap('确认打款'); await k.tap('稍后再查'); const b = await js(k, () => [...document.querySelectorAll('main button')].filter(b => b.offsetParent && !b.disabled).map(b => b.innerText).join()); ok(b.includes('按单号查结果') && !/确认打款|没转成功/.test(b), '待查时还能：' + b);
});

/* ---------- U5 关联记录 ---------- */
test('十六轮U5 封禁记录直达这个人的申诉；只是打开，不会解封；回来还是那一条', WEB, async k => {
  await go(k, 'cs', 'AdmBans.html?clean=1'); await row(k, 'fuli_mei').getByRole('link', { name: '看申诉' }).click(); await k.wait(200); const t = await k.p.locator('.adm-d').innerText(); ok(t.includes('福利官小美') && t.includes('fuli_mei'), '不是他的申诉'); ok(await js(k, () => !!Dir.user('fuli_mei').ban && !!Bans.of('fuli_mei')), '跳转就解封了'); await k.fill('回复用户', '写了一半'); await k.p.locator('.adm-d a', { hasText: '看封禁记录' }).click(); await k.wait(150); ok((await main(k)).includes('fuli_mei'), '没定位到封禁'); await k.p.locator('.adm-back').click(); await k.wait(200); eq(await k.p.getByLabel('回复用户').inputValue(), '写了一半', '草稿没了'); ok((await k.p.locator('.adm-d').innerText()).includes('fuli_mei'), '回来换了人');
  await k.tap('申诉通过，恢复账号'); eq(await js(k, () => !!Dir.user('fuli_mei').ban + '' + !!Bans.of('fuli_mei')), 'falsefalse', '点了才恢复'); eq(await logs(k, '申诉通过'), 1, '日志');
});
test('十六轮U5 提现遇到冻结：直接看这个人的冻结申请，回来原单还在；打开不会解冻', WEB, async k => {
  await go(k, 'fin', 'AdmWithdraw.html?clean=1'); await q(k, '高手张'); await k.p.locator('main a', { hasText: '看冻结申请' }).click(); await k.wait(200); eq(await k.p.locator('tbody tr').count(), 1, '出了别人的'); ok((await main(k)).includes('gaoshou_z') && await js(k, () => !!Dir.user('gaoshou_z').frz), '跳转就解冻了'); await k.p.locator('.adm-back').click(); await k.wait(200); ok((await main(k)).includes('TX20261227223814052') && await k.has('零钱已经冻结'), '原单没了');
  await k.p.locator('main a', { hasText: '看冻结申请' }).click(); await k.wait(200); await k.tap('同意'); await k.tap('同意解冻'); await k.p.locator('.adm-back').click(); await k.wait(200); ok(!(await k.has('零钱已经冻结')) && await k.p.getByRole('button', { name: '审核通过' }).count(), '解冻后原单没有跟着变');
});
test('十六轮U5 打款填到一半去看用户，回来流水号还在；换了人就不给', WEB, async k => {
  await go(k, 'fin', 'AdmWithdraw.html?o=TX20261228084711903&clean=1'); ok((await main(k)).includes('何建军') && await k.has('第二步：打款'), '没有定位到待打款'); await k.fill('付款流水号', 'SIM-HALF'); await k.tap('查看用户', { wait: 200 }); ok((await panel(k).innerText()).includes('he-shifu'), '不是他'); await k.p.locator('.adm-back').click(); await k.wait(200); eq(await k.p.getByLabel('付款流水号', { exact: true }).inputValue(), 'SIM-HALF', '草稿没了'); await k.tap('查看用户', { wait: 200 }); await as(k, 'acc'); await k.p.reload(); await k.wait(100); await k.p.locator('.adm-back').click(); await k.wait(200); eq(await k.p.getByLabel('付款流水号', { exact: true }).inputValue(), '', '给了别人');
  await k.open(A + 'AdmWithdraw.html?o=TX000'); ok(await k.has('没有找到单号 TX000'), '没说明');
});
test('十六轮U5 充值没到账：客服只看进度，点一次交给财务；财务首页直接打开那一单', WEB, async k => {
  await go(k, 'cs', 'AdmFeedback.html?clean=1'); await q(k, '李文博'); eq(await k.p.locator('main a', { hasText: '看这笔' }).count(), 0, '客服能看单子'); await k.tap('交财务核对'); ok(await k.has('财务正在核对'), '没有进度'); eq(await k.p.locator('main').getByRole('button', { name: '交财务核对' }).count(), 0, '还能再交'); eq(await js(k, () => Fb.open().length), 5, '交出去就结案了'); await as(k, 'fin'); await k.open(A + 'AdmHome.html'); await k.p.locator('.adm-work a', { hasText: '客服转来的充值反馈' }).click(); await k.wait(200); ok((await main(k)).includes('CZ20261226141503318') && await k.has('补入账'), '不是那一单'); await k.p.locator('main button', { hasText: '补入账' }).click(); await k.wait(60); await dlg(k).locator('input').first().fill('已核对'); await dlg(k).getByRole('button', { name: '补入账' }).click(); await k.wait(100);
  await as(k, 'cs'); await k.open(A + 'AdmFeedback.html?k=3'); ok(await k.has('已补入账'), '客服看不到结果');
});
test('十六轮U5 举报进查询：带上人和举报编号，原因自己写，自己点才查；回来还是那条举报', WEB, async k => {
  await go(k, 'cs', 'AdmReports.html?clean=1'); await k.p.locator('main a', { hasText: '查更多聊天内容' }).click(); await k.wait(200); eq(await k.p.getByLabel('用户或群').inputValue(), 'gaoshou_z', '没带上人'); ok(await k.has('来自举报 R1203'), '没写来源'); eq(await k.p.getByLabel('查询原因').inputValue(), '', '替人写了原因'); eq(await logs(k, '查聊天记录'), 0, '打开就查了'); await k.tap('查询'); ok(await k.has('请写清楚查询原因'), '没写原因也查了'); await k.fill('查询原因', '核对有没有诱导转账'); await k.tap('查询'); await k.wait(600); ok(await k.has('先转 800 保证金'), '没查到'); ok(await js(k, () => Adm.logs()[0].c.join().includes('举报 R1203：核对有没有诱导转账')), '日志没有来源'); await k.p.locator('.adm-back').click(); await k.wait(200); ok((await k.p.locator('.adm-d').innerText()).includes('R1203'), '回来换了'); eq(await js(k, () => Rp.open().length), 5, '查一下就结案了');
  await k.open(A + 'AdmAudit.html'); await k.fill('用户或群', '安然'); await k.fill('查询原因', '示例核对'); await k.tap('查询'); ok(await k.has('有 2 个叫这个名字的用户'), '同名没分开'); await k.fill('用户或群', '没有这个人'); await k.tap('查询'); ok(await k.has('没有找到这个用户或群'), '不存在也查了');
});
