// 第十八轮：系统管理员的菜单把「系统设置」排到首页下面，其他岗位不变；付款人和实名不一致时，确认框里也写明
const { test, ok, eq, WEB } = require('../test.js');
const { DLG, js, TOP, pass, yes } = require('../topup-kit.js');
const A = 'admin/', go = async (k, w, u, q = '') => { await k.open(A + 'AdmHome.html?clean=1'); await js(k, w => Adm.set(w), w); await k.open(A + u + '.html?clean=1' + q); };
const SYS = '系统设置', FOLD = ['注册和参数', '功能开关和品牌', '管理员和登录安全', '角色权限', '操作日志'];
/* 看得见的菜单，按类排好；展开的「更多」写成「更多+」 */
const menu = k => js(k, () => [...document.querySelector('.adm-links').children].filter(n => n.offsetParent).map(n => (n.matches('.adm-group') ? '|' + n.innerText.trim() + ':' : n.matches('.adm-rest') ? '更多' + (n.getAttribute('aria-expanded') === 'true' ? '+' : '') : n.querySelector('span').innerText.trim())).join(' '));
const part = (m, g) => ((m.split('|').find(x => x.startsWith(g + ':')) || '').split(': ')[1] || '').trim(), more = (k, g) => k.p.locator('.adm-links').evaluateHandle((e, g) => { let on = ''; for (const n of e.children) { if (n.matches('.adm-group')) on = n.innerText.trim(); else if (n.matches('.adm-rest') && on === g) return n; } }, g).then(h => h.asElement());
/* 不滚动，这一项是不是整个露在屏幕里、点得到。返回中心点 */
const at = (k, t) => js(k, t => { const e = [...document.querySelectorAll('.adm-links a, .adm-links button')].find(a => a.innerText.replace(/\s*\d+$/, '').trim() === t); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && hit && e.contains(hit) ? { x, y } : null; }, t);
const click = async (k, t, m) => { const p = await at(k, t); ok(p, (m || '') + '第一屏点不到「' + t + '」'); await k.p.mouse.click(p.x, p.y); await k.wait(150); };

const SAME = {
  cs: '首页 |用户管理: 用户 新增和导入 实名审核 反馈和申诉 举报处理 封禁记录 查聊天记录 |群聊管理: 群聊 敏感词',
  fin: '首页 |用户管理: 用户 |财务管理: 人工充值 充值审核 提现打款 交易流水 资金调整 额度设置 更多 |运营管理: 签到 更多',
  acc: '首页 |用户管理: 用户 |财务管理: 人工充值 充值审核 提现打款 交易流水 资金调整 额度设置 更多 |运营管理: 签到',
  ops: '首页 |用户管理: 用户 |运营管理: 系统通知 邀请码 签到 工作台应用 版本更新 更多'
};
for (const w in SAME) test('十八轮03 ' + w + ' 的菜单顺序和入口都没有变；直接打开系统设置的网址，当前页还是排在最后', WEB, async k => {
  await go(k, w, 'AdmHome'); eq(await menu(k), SAME[w], '菜单'); await go(k, w, 'AdmSettings'); eq(await menu(k), SAME[w] + ' |系统设置: 注册和参数', '系统设置页');
});
for (const [x, y] of [[1024, 680], [1366, 768]]) test('十八轮03 系统管理员 ' + x + '×' + y + '：第一屏不滚动就点得到第三方服务、线路配置、用户、群聊', [x, y], async k => {
  await go(k, 'sup', 'AdmHome'); eq(await menu(k), '首页 |系统设置: 第三方服务 线路配置 更多 |用户管理: 用户 新增和导入 实名审核 反馈和申诉 举报处理 封禁记录 查聊天记录 |群聊管理: 群聊 敏感词 |财务管理: 交易流水 额度设置 更多 |运营管理: 系统通知 邀请码 签到 工作台应用 版本更新 更多', '顺序');
  for (const [t, f] of [['第三方服务', 'AdmHealth'], ['线路配置', 'AdmLines'], ['用户', 'AdmUsers'], ['群聊', 'AdmGroups']]) { await click(k, t); eq((await k.file()).split(/[?.]/)[0], f, t); ok(!(await k.has('这一页只能看')), t + '不能办'); await k.open(A + 'AdmHome.html?clean=1'); }
  for (const [t, f] of FOLD.map((t, i) => [t, ['AdmSettings', 'AdmFeatures', 'AdmAdmins', 'AdmRoles', 'AdmLogs'][i]])) { await click(k, '更多'); await click(k, t, '展开后，'); eq((await k.file()).split(/[?.]/)[0], f, t); eq(await k.p.locator('.adm-links a[aria-current=page]').innerText(), t, '当前页'); ok(await at(k, t), '进去以后看不到当前页'); await k.open(A + 'AdmHome.html?clean=1'); }
});
test('十八轮03 系统设置、财务、运营的「更多」各管各的；收起来还认得出当前页', WEB, async k => {
  await go(k, 'sup', 'AdmHome'); const G = [SYS, '财务管理', '运营管理'], open = async () => { const m = await menu(k); return G.map(g => +part(m, g).includes('更多+')).join(''); }; eq(await open(), '000', '一开始');
  for (const [g, want] of [[SYS, '100'], ['运营管理', '101'], ['财务管理', '111'], [SYS, '011'], ['运营管理', '010'], ['财务管理', '000']]) { await (await more(k, g)).click(); await k.wait(40); eq(await open(), want, '点「' + g + '」'); }
  await go(k, 'sup', 'AdmRoles'); eq(await open(), '100', '当前页所在的一类'); eq(part(await menu(k), SYS), '第三方服务 线路配置 更多+ ' + FOLD.join(' '), '展开'); await (await more(k, SYS)).click(); await k.wait(40); eq(part(await menu(k), SYS), '第三方服务 线路配置 更多 角色权限', '收起'); eq(await k.p.locator('.adm-links a[aria-current=page]').innerText(), '角色权限', '当前页');
});
test('十八轮03 只用键盘：按 Tab 走到系统设置，展开、进去、收起', WEB, async k => {
  await go(k, 'sup', 'AdmHome'); const on = () => js(k, () => document.activeElement.innerText.trim()), to = async t => { for (let i = 0; i < 16; i++) { await k.p.keyboard.press('Tab'); if (await on() === t) return; } throw Error('Tab 走不到「' + t + '」'); };
  await to('第三方服务'); await to('线路配置'); await to('更多'); await k.p.keyboard.press('Enter'); await k.wait(40); eq(await on(), '更多', '焦点丢了'); await to('角色权限'); await k.p.keyboard.press('Enter'); await k.wait(200); eq((await k.file()).split(/[?.]/)[0], 'AdmRoles', '没进去'); await to('更多'); await k.p.keyboard.press('Space'); await k.wait(40); eq(part(await menu(k), SYS), '第三方服务 线路配置 更多 角色权限', '空格收起'); await to('角色权限');
});
/* 后台没有字号设置，大字就是浏览器放大：1024×680 放大到 130%、150%，能用的地方是下面这么大 */
for (const [n, x, y] of [['1024×680', 1024, 680], ['放大到 130%', 788, 523], ['放大到 150%', 683, 453]]) for (const th of ['light', 'dark']) test('十八轮03 ' + n + (th === 'dark' ? '，深色' : '，浅色') + '：全部展开以后，用滚轮每一项都到得了、点得到', [x, y], async k => {
  await go(k, 'sup', 'AdmHome', '&theme=' + th); if (await k.p.getByRole('button', { name: '全部菜单' }).isVisible()) await k.tap('全部菜单'); for (const g of [SYS, '财务管理', '运营管理']) { await (await more(k, g)).evaluate(e => e.click()); await k.wait(30); }
  const L = await js(k, () => [...document.querySelectorAll('.adm-links a')].filter(a => a.offsetParent).map(a => a.innerText.replace(/\s*\d+$/, '').trim())), miss = new Set(L); for (const t of FOLD) ok(miss.has(t), '缺 ' + t); await k.p.mouse.move(100, Math.min(300, y - 40));
  for (let i = 0; i < 40 && miss.size; i++) { for (const t of [...miss]) if (await at(k, t)) miss.delete(t); await k.p.mouse.wheel(0, 90); await k.p.waitForTimeout(30); } eq([...miss].join(), '', '滚不到'); ok((await k.noScroll())[0], '横向溢出');
});

/* ---------- 04 付款人不一致 ---------- */
const ask = async (k, id, v, no) => { await k.open(TOP + '?clean=1&o=' + id); await pass(k, no, v); return (await k.p.locator(DLG).last().innerText()).replace(/\s+/g, ' '); };
test('十八轮04 付款人和实名不一致的，确认框写明；正常单一个字不变；都还是一个确认框，能不能存入的规则没有变', WEB, async k => {
  await go(k, 'fin', 'AdmHome'); const bad = await ask(k, 'CZ20261228091841205', '800', 'DEMO-PAYER-18'); ok(bad.includes('金额一致，付款人与实名不一致，请先核对'), '没写明：' + bad); ok(bad.includes('CZ20261228091841205') && bad.includes('DEMO-PAYER-18') && bad.includes('确认存入 800.00 元'), '原来的内容少了'); ok(!bad.includes('实收和申请金额一致'), '还容易看成都一致'); await yes(k); eq(await js(k, () => Dir.user('ahmadfaiz').bal), 200000, '规则变了'); eq(await k.p.locator(DLG).count(), 0, '多了一步');
  const good = await ask(k, 'CZ20261228090533862', '300', 'DEMO-OK-18'); eq(good, '给林晓雨存入 300.00 元？ 单号 CZ20261228090533862，附言 CZ4791。银行流水号 DEMO-OK-18，实收和申请金额一致。 取消 确认存入 300.00 元', '正常单'); await yes(k); eq(await js(k, () => Dir.user('xiaoyu_lin').bal), 176000, '正常单');
  const memo = await ask(k, 'CZ20261228095214731', '2000', 'DEMO-MEMO-18'); ok(memo.includes('实收和申请金额一致') && !memo.includes('不一致'), '没写附言的不该多一句');
});
