// 第四轮：后台演示身份、示例品牌分开存、App 短信登录两页、禁加群内两边的权限、失效原因
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...a) => { await k.tap('演示'); for (const t of a) await k.tap(t); await k.tap('收起'); };
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); if (size) await p.setViewportSize({ width: size[0], height: size[1] }); return k.on(p); };
const dlg = k => k.p.locator('[role=dialog]').last().innerText(), me = k => k.p.locator('.adm-me').innerText().then(t => t.trim()), row = (k, n) => k.p.locator(`.k-cell:has-text("${n}")`).first().innerText();
const js = (k, fn, x) => k.p.evaluate(fn, x), who = async (k, n) => { await k.css(`.k-cell:has-text("${n}")`); await k.tap('查看资料'); };
const mine = k => k.p.locator('.k-group').filter({ hasText: '我发出的' }).last().innerText();
const CS = '小何（客服）', SUP = '系统管理员', ACC = 'liu_dashan', ID = '80015527';

/* ---------- 01 身份 ---------- */
test('四轮01 客服从菜单、详情页、直接打开地址，都进不了群好友权限，身份不变', WEB, async k => {
  await k.open('admin/AdmUser.html?id=gaoshou_z'); await demo(k, '乙'); eq(await me(k), CS, '开始的身份'); await js(k, () => Friend.grant('gao', true, '系统管理员')); await k.open('admin/AdmUser.html?id=gaoshou_z&clean=1');
  const card = await k.p.locator('.k-card:has-text("直接加好友授权")').innerText(); ok(card.includes('由系统管理员处理'), '没有引导'); ok(!/已授权|没有授权/.test(card), '客服看到了授权状态'); eq(await k.p.locator('main a[href="AdmFriend.html"], nav a[href="AdmFriend.html"]').count(), 0, '还有入口');
  await k.open('admin/AdmFriend.html?clean=1'); eq(await me(k), CS, '直接打开后身份变了'); ok(await k.has('没有权限看这一页'), '没有拦住'); ok(!(await k.has('高手张')) && !(await k.has('授权记录')), '看到了授权资料'); eq(await k.p.locator('main [role=switch]').count(), 0, '还能改默认');
  for (const f of ['AdmHome', 'AdmRoles', 'AdmLogs', 'AdmWithdraw', 'AdmAudit', 'AdmUsers']) { await k.open('admin/' + f + '.html?clean=1'); eq(await me(k), CS, f + ' 的身份'); }
});
test('四轮01 在演示面板换成系统管理员后能授权和收回，记录写当时的身份', WEB, async k => {
  await k.open('admin/AdmUser.html?id=gaoshou_z'); await demo(k, '乙', SUP); eq(await me(k), SUP, '页头'); ok((await k.p.locator('.k-card:has-text("直接加好友授权")').innerText()).includes('没有授权'), '管理员看不到状态'); ok(await k.p.locator('nav a:has-text("群内加好友权限")').count(), '菜单没有入口');
  await k.tap('去给授权', { wait: 200 }); eq(await me(k), SUP, '跳转后身份变了'); await k.css('tr:has-text("高手张") button:has-text("授权")'); await k.tap('授权'); const log = () => k.p.locator('table').last().innerText(); ok((await log()).includes(SUP), '记录没有身份'); await k.css('tr:has-text("高手张") button:has-text("收回")'); await k.tap('收回'); ok((await log()).includes('收回'), '没有收回记录');
  await k.p.reload(); await k.wait(120); eq(await me(k), SUP, '刷新后身份变了'); await demo(k, CS); ok(await k.has('没有权限看这一页') && !(await k.has('高手张')), '换回客服还能看'); await demo(k, SUP); ok((await log()).includes('高手张'), '记录没了');
});
test('四轮01 确认时被降权：授权、收回、改默认都不生效', WEB, async k => {
  await k.open('admin/AdmFriend.html'); await demo(k, '乙', SUP); await js(k, () => Friend.grant('meng', true, '系统管理员')); await k.p.reload(); await k.wait(100); const n = () => js(k, () => Friend.logs().length), was = await n();
  await k.css('tr:has-text("高手张") button:has-text("授权")'); const b = await tab(k, WEB); await b.open('admin/AdmUser.html?id=gaoshou_z'); await demo(b, CS); await k.p.bringToFront(); await k.wait(80); ok((await dlg(k)).includes('你现在不能授权') && (await dlg(k)).includes(CS), '弹窗没有跟着变'); await k.tap('知道了'); eq(await js(k, () => Friend.granted('gao')), false, '还是授权了');
  // 没收到通知的旧页面，提交时也要重新读身份
  const c = await tab(k, WEB, () => addEventListener('storage', e => e.stopImmediatePropagation(), true)), sup = async () => { await js(k, () => Adm.set('sup')); await c.open('admin/AdmFriend.html?clean=1'); await c.p.bringToFront(); }, drop = () => js(k, () => Adm.set('cs'));
  await sup(); await c.css('tr:has-text("高手张") button:has-text("授权")'); await drop(); await c.tap('授权'); ok(await c.has('没有保存'), '授权没拦住'); eq(await js(c, () => Friend.granted('gao')), false, '授权生效了');
  await sup(); await c.css('tr:has-text("小孟") button:has-text("收回")'); await drop(); await c.tap('收回'); ok(await c.has('没有保存'), '收回没拦住'); eq(await js(c, () => Friend.granted('meng')), true, '收回生效了');
  await sup(); await drop(); await c.p.getByRole('switch', { name: '默认禁止互相加好友' }).click(); await c.wait(60); ok(await c.has('没有保存'), '改默认没拦住'); eq(await js(c, () => Friend.def()), true, '默认被改了'); eq(await n(), was, '多了记录');
});
test('四轮01 其他后台页的操作记录也写当时的身份', WEB, async k => {
  await k.open('admin/AdmImport.html'); await demo(k, SUP); eq(await me(k), SUP, '页头'); await k.open('admin/AdmLines.html?clean=1'); eq(await me(k), SUP, '换页后'); await k.open('admin/AdmAudit.html?clean=1'); await k.fill('用户或群', '高手张'); await k.p.getByLabel(/原因/).last().fill('核对投诉内容'); await k.p.locator('main .k-btn').last().click(); await k.wait(650); await k.tap('查询记录'); ok((await k.p.locator('tbody tr').first().innerText()).includes(SUP), '记录的身份不对');
});

/* ---------- 02 示例品牌 ---------- */
const switchTo = (k, b) => demo(k, b === 'b' ? '乙' : '甲（默认）');
test('四轮02 甲→乙→甲→乙：群开关、角色、授权、申请、好友、移出、新群都不串，切回乙恢复', APP, async k => {
  await k.open('app/Members.html?c=hike'); await demo(k, '乙', '禁止互加', '已授权'); await who(k, '大刘'); await k.tap('加为好友'); await k.tap('发送申请'); await js(k, () => { Chats.setRank('hike', '林晓雨', '管理员'); Chats.kick('hike', '安然'); Chats.set('hike', { notice: '乙的公告', quiet: 'all' }); Friend.agree('r1'); });
  await k.open('app/NewGroup.html'); await k.css('.k-cell:has-text("老周"), label:has-text("老周")'); await k.css('.k-cell:has-text("苏念"), label:has-text("苏念")'); await k.tap('建群（2 人）', { wait: 250 }); await k.open('app/NewFriends.html'); ok((await mine(k)).includes('等对方同意'), '乙的申请没发出');
  const clean = async m => {
    await k.open('app/NewFriends.html?clean=1'); ok(!(await k.has('我发出的')), m + '看到乙的申请'); ok((await k.p.locator('.k-cell:has-text("孟晓") button').count()) === 1, m + '孟晓已处理');
    await k.open('app/Members.html?c=hike&clean=1'); ok(await k.has('安然') && await k.has('（36）'), m + '成员少了'); ok(!(await row(k, '林晓雨')).includes('管理员'), m + '角色带过来了'); await who(k, '大刘'); ok((await dlg(k)).includes(ACC) && await k.p.getByRole('button', { name: '加为好友' }).isEnabled(), m + '甲不能申请');
    await k.open('app/Contacts.html?clean=1'); ok(!(await k.has('孟晓')), m + '好友带过来了'); await k.open('app/Main.html?clean=1'); ok(!(await k.has('老周、苏念')), m + '新群带过来了'); ok(!(await js(k, () => Friend.logs().length)), m + '授权记录带过来了'); eq(await js(k, () => Chats.get('hike').notice), '进山请结伴，带够水', m + '公告');
  };
  await switchTo(k, ''); ok(!(await k.has('我发出的')), '切换后马上还能看到'); await clean('甲：'); await js(k, () => { Chats.kick('hike', '小孟'); Friend.apply('mx', '', ''); }); // 甲也留下自己的进度
  await k.open('app/NewFriends.html'); await switchTo(k, 'b');
  for (const m of ['切回：', '刷新：']) {
    ok((await mine(k)).includes('大刘') && !(await mine(k)).includes('孟晓'), m + '乙的申请没恢复'); await k.open('app/Members.html?c=hike&clean=1'); ok(!(await k.has('安然')) && await k.has('小孟') && (await row(k, '林晓雨')).includes('管理员'), m + '乙的成员没恢复'); await k.open('app/Contacts.html?clean=1'); ok(await k.has('孟晓'), m + '乙的好友没恢复'); await k.open('app/Main.html?clean=1'); ok(await k.has('老周、苏念'), m + '乙的新群没恢复');
    eq(await js(k, () => [Friend.ban('hike'), Friend.ban('new1'), Friend.granted('me'), Chats.get('hike').notice, Chats.get('hike').quiet].join()), 'true,true,true,乙的公告,all', m + '开关和授权'); await k.open('app/NewFriends.html'); await k.p.reload(); await k.wait(100);
  }
  await switchTo(k, ''); await k.open('app/Members.html?c=hike&clean=1'); ok(!(await k.has('小孟')) && await k.has('安然'), '甲自己的进度没了');
});
test('四轮02 两个标签页：一边切品牌，另一边跟着换，没关的弹窗不会确认到别的品牌', APP, async k => {
  await k.open('app/Members.html?c=hike'); await demo(k, '乙', '已授权'); await who(k, '大刘'); await k.tap('加为好友'); const b = await tab(k, APP); await b.open('app/NewFriends.html'); await switchTo(b, ''); await k.p.bringToFront(); await k.wait(250);
  eq(await k.p.locator('[role=dialog]').count(), 0, '乙的弹窗还开着'); eq(await js(k, () => Friend.brand()), false, '没有跟着换'); eq(await js(k, () => Friend.sent().length), 0, '甲多了申请');
  await switchTo(b, 'b'); await js(b, () => { Chats.setRank('hike', '大刘', '管理员'); Chats.kick('hike', '小孟'); }); await k.wait(250); await k.p.bringToFront(); ok((await row(k, '大刘')).includes('管理员') && !(await k.has('小孟')), '角色和成员没有同步到另一页'); await k.p.reload(); await k.wait(100); ok((await row(k, '大刘')).includes('管理员'), '刷新后没了');
  await js(k, () => Chats.create(['su', 'lin'])); await k.wait(200); eq(await js(b, () => Chats.create(['he', 'lin'])), 'new2', '两个标签页建的群编号重复');
});
test('四轮02 总览页切换也是同一份数据；乙的新群在甲里打不开，也不会错开成别的聊天', APP, async k => {
  await k.open('app/NewFriends.html'); await switchTo(k, 'b'); await js(k, () => { Friend.setBan('hike', true); Chats.create(['su', 'lin']); }); await k.open('index.html'); await k.tap('示例品牌：乙'); ok(await k.has('示例品牌：甲'), '总览没切'); await k.open('app/Members.html?c=hike&clean=1'); eq(await js(k, () => Friend.ban('hike')), false, '开关带到甲');
  for (const f of ['Group', 'GroupInfo', 'Members', 'GroupAdmin']) { await k.open(`app/${f}.html?c=new1&clean=1`); ok(await k.has('这里没有这个聊天'), f + ' 打开了别的聊天'); } await k.open('app/FriendCard.html?c=daliu&clean=1'); ok(await k.has('还不是好友') && !(await k.has('xiaoyu_lin')), '显示了别人的资料');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('web/WebChat.html?c=new1&clean=1'); ok(await k.has('相亲相爱一家人'), '网页版打不开'); await k.open('index.html'); await k.tap('示例品牌：甲'); await k.open('app/Members.html?c=new1&clean=1'); ok(await k.has('苏念'), '乙的新群没恢复');
});
test('四轮02 付款结果回来时已经换了品牌，消息补到付款的那个品牌', WEB, async k => {
  await k.open('web/WebChat.html?c=hike&clean=1'); const r = await js(k, () => { Friend.setBrand('b'); const tx = Pay.save({ id: 'SAMPLE1', k: 'hike', kind: 'rp', fen: 880, memo: '测试' }); Friend.setBrand(''); Pay.finish(tx, 'ok'); const n = () => Chats.get('hike').l.filter(m => m.tx === 'SAMPLE1').length, a = n(); Friend.setBrand('b'); return [a, n(), Pay.orders().length].join(); }); eq(r, '0,1,1', '甲、乙、账单');
});

test('四轮02 顺带：建完新群回到消息列表能正常显示；删除聊天不等于退群', APP, async k => {
  await k.open('app/Main.html?clean=1'); await js(k, () => Chats.create(['su', 'lin'])); await k.p.reload(); await k.wait(100); ok(await k.has('苏念、林晓雨的群') && await k.has('妈妈'), '消息列表空白'); await k.p.locator('[data-c=hike]').click({ button: 'right' }); await k.wait(60); await k.tap('删除聊天'); await k.tap('删除'); ok(!(await k.has('周末徒步群')), '没删掉'); eq(await js(k, () => Friend.check('hike', 'me', 'daliu')), '', '删聊天被当成退群');
});

/* ---------- 03 App 短信登录两页 ---------- */
const login = async (k, tel, q = '?clean=1', zone) => { await k.open('app/Login.html' + q); if (zone) await k.p.getByLabel('国家和地区').selectOption(zone); await k.fill('手机号', tel); await k.p.locator('[type=checkbox], [role=checkbox]').first().click(); await k.tap('获取验证码', { wait: 200 }); };
const keys = async (k, v) => { for (const c of v) await k.tap(c); }, code = k => k.p.locator('.cd-box').innerText().then(t => t.replace(/\s/g, '')), sec = async k => +((await k.text()).match(/(\d+) 秒后/) || [])[1];
test('四轮03 验证码页用上一步的号码，网址里没有号码；首次是空的，倒计时真的在走', APP, async k => {
  await login(k, '13900001234'); eq(k.file(), 'Code.html', '网址'); ok(await k.has('+86 139 ＊＊＊＊ 1234') && !(await k.has('6021')) && !(await k.has('13900001234')), '号码不对'); eq(await code(k), '', '已经填了数字'); const a = await sec(k); ok(a >= 58 && a <= 60, '倒计时从 ' + a + ' 开始'); await k.wait(2100); const b = await sec(k); ok(b <= a - 2, '倒计时没走'); await k.p.reload(); await k.wait(120); ok(await sec(k) <= b, '刷新后重新计时'); eq(await code(k), '', '刷新后有数字');
  await keys(k, '00'); ok(!(await k.has('验证通过')), '两位就通过了'); await k.tap('删除'); eq(await code(k), '0', '删除'); await login(k, '51234567', '?clean=1', '+852'); ok(await k.has('+852 512 ＊＊＊＊ 4567'), '区号没带过来');
});
test('四轮03 输错、过期、重发、通过', APP, async k => {
  await login(k, '13900001234', ''); await keys(k, '000000'); ok(await k.has('验证码不对') && !(await k.has('验证通过')), '输错没提示'); eq(await code(k), '', '没清空'); await demo(k, '已过期'); await keys(k, '123456'); ok(await k.has('验证码过期了') && !(await k.has('验证通过')), '过期没拦住'); eq(await k.p.getByRole('button', { name: '重新发送验证码' }).count(), 0, '倒计时没完就能重发');
  await demo(k, '马上结束'); await keys(k, '12'); await k.tap('重新发送验证码'); eq(await code(k), '', '重发后旧数字还在'); ok(await sec(k) >= 58, '重发后没有重新计时'); await k.wait(1100); ok(await sec(k) <= 59, '重发后倒计时没走'); await keys(k, '123456'); ok(await k.has('验证通过，进入消息'), '新验证码不能用');
  await js(k, () => { const now = Date.now; Date.now = () => now() + 301e3; }); await k.tap('验证通过，进入消息'); ok(await k.has('验证码过期了') && k.file() === 'Code.html', '放过期了还能进'); await demo(k, '马上结束'); await k.tap('重新发送验证码'); await keys(k, '654321'); await k.tap('验证通过，进入消息', { wait: 200 }); ok(k.file().startsWith('Main.html'), '没进消息'); ok(!(await js(k, () => JSON.stringify({ ...sessionStorage }))).includes('139'), '登录后号码还留着'); await k.open('app/Code.html?clean=1'); ok(await k.has('还没有手机号'), '用过的还能用');
});
test('四轮03 换了号码，旧验证码作废；同一个号码一分钟内不重复发；没有号码时引导回上一步', APP, async k => {
  await k.open('app/Code.html?clean=1'); ok(await k.has('还没有手机号') && !(await k.has('秒后')), '没有号码也能填'); await k.tap('去填手机号', { wait: 150 }); await login(k, '13900001234'); await k.wait(1200); await k.p.getByRole('link', { name: '返回' }).click(); await k.wait(150); eq(await k.p.getByLabel('手机号', { exact: true }).inputValue(), '13900001234', '返回后号码没了');
  await k.p.locator('[type=checkbox], [role=checkbox]').first().click(); await k.tap('获取验证码', { wait: 200 }); ok(await sec(k) <= 59, '重复发了一条'); await k.open('app/Login.html?clean=1'); await k.fill('手机号', '13700005678'); await k.open('app/Code.html?clean=1'); ok(await k.has('还没有手机号'), '改了号码旧码还能用');
  await login(k, '13700005678'); ok(await k.has('+86 137 ＊＊＊＊ 5678') && await sec(k) >= 58, '新号码没有重新发'); await login(k, '1390000', ''); ok(await k.has('＊＊＊＊') && !(await k.has('1390000')), '短号码没有遮住');
});
test('四轮03 两页的布局：360、390、412 宽，标准和特大字，浅色和深色', APP, async k => {
  for (const [w, h] of [[360, 720], [390, 844], [412, 915]]) for (const fs of [1, 1.3]) for (const theme of ['light', 'dark']) {
    const at = [w, fs, theme].join(' '), q = `?clean=1&fs=${fs}&theme=${theme}`; await k.p.setViewportSize({ width: w, height: h }); await js(k, () => { try { sessionStorage.clear(); } catch (e) {} }); await login(k, '13900001234', q); await k.open('app/Code.html' + q);
    const fits = async (m, sel) => { ok((await k.noScroll())[0], at + m + ' 横向溢出'); const bad = await js(k, sel => { const top = document.querySelector('.cd-keys').getBoundingClientRect().top; return [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.bottom > top * (e.closest('.cd-keys') ? 9 : 1) || e.scrollWidth > e.clientWidth + 1; }).map(e => e.className + e.textContent); }, sel); eq(bad.join(), '', at + m + ' 放不下'); };
    await fits('空着', '.cd-box span, .cd-wait, .cd p, .cd-keys button'); await keys(k, '000000'); await fits('输错', '.cd-box span, .cd .k-err, .cd-wait'); await keys(k, '888888'); await fits('通过', '.cd-box span, .cd .k-btn'); ok(await k.p.locator('.cd .k-btn, .cd-keys button').evaluateAll(l => l.every(e => e.getBoundingClientRect().height >= 44)), at + ' 按钮太小');
  }
});

/* ---------- 04 两边的权限 ---------- */
const B = "Friend.setBrand('b'); Friend.setBan('hike', true); ";
test('四轮04 规则表：申请人和接收人都要看，两种权限互不代替', APP, async k => {
  await k.open('app/NewFriends.html?clean=1');
  const T = [['普通→普通，都没有', '', 'ban'], ['普通→普通，申请人有授权', "Friend.grant('me', 1)", ''], ['普通→普通，只有接收人能接收', "Friend.setRecv('daliu', 1)", 'ban'], ['普通→普通，只有接收人有授权', "Friend.grant('daliu', 1)", 'ban'],
    ['普通→管理员，对方不接收', 'adm()', 'recv'], ['普通→管理员，有授权但对方不接收', "adm(); Friend.grant('me', 1)", 'recv'], ['普通→管理员，对方接收', "adm(); Friend.setRecv('daliu', 1)", ''], ['管理员→普通', "Chats.setRole('hike', 'admin')", ''], ['群主→管理员，对方不接收', "adm(); Chats.setRole('hike', 'owner')", ''],
    ['隐藏成员：普通→普通，有授权', "hide(); Friend.grant('me', 1)", 'hide'], ['隐藏成员：普通→管理员，对方接收', "hide(); adm(); Friend.setRecv('daliu', 1)", ''], ['隐藏成员：管理员→普通', "hide(); Chats.setRole('hike', 'admin')", ''], ['允许互加：普通→管理员', "Friend.setBan('hike', false); adm()", ''], ['允许互加但隐藏成员', "Friend.setBan('hike', false); hide()", 'hide'],
    ['申请人离群', "Chats.set('hike', { gone: 1 }); Friend.grant('me', 1)", 'from'], ['接收人离群', "Chats.kick('hike', '大刘'); Chats.setRole('hike', 'owner')", 'to'], ['都离群', "Chats.set('hike', { gone: 1 }); Chats.kick('hike', '大刘')", 'both'], ['甲：有权限也不算', "Friend.setBrand(''); Friend.setBan('hike', true); adm(); Friend.setRecv('daliu', 1)", 'recv']];
  for (const [n, s, want] of T) eq(await js(k, s => { Page.reset(); return Function('adm', 'hide', s)(() => Chats.setRank('hike', '大刘', '管理员'), () => Chats.set('hike', { hideM: 1 })), Friend.check('hike', 'me', 'daliu'); }, B + s), want, n);
});
for (const [name, size] of [['App', APP], ['网页版', WEB]]) test(`四轮04 ${name}：向管理员申请，看对方有没有接收权限；同意前再查一遍`, size, async k => {
  const web = name === '网页版', url = web ? 'web/WebChat.html?c=hike' : 'app/Members.html?c=hike', card = async () => { await k.open(url); if (web) { await k.tap('查看和管理成员', { has: 1 }); await k.css('.k-pop .k-cell:has-text("大刘")'); await k.tap('查看资料'); } else await who(k, '大刘'); }, off = async t => { ok(await k.p.getByRole('button', { name: '不能通过这个群加好友' }).isDisabled() && (await dlg(k)).includes(t), t + '：' + await dlg(k)); await k.p.keyboard.press('Escape'); };
  await k.open(url); await demo(k, '乙', '禁止互加', '已授权'); await js(k, () => Chats.setRank('hike', '大刘', '管理员')); await card(); await off('对方现在不接收'); await k.open(url); await demo(k, '没有授权', '具备接收权限'); await js(k, () => Friend.setRecv('daliu', true)); await card(); await k.tap('加为好友'); await k.tap('发送申请'); ok(await k.has('等对方同意'), '对方能接收却发不出');
  for (const [undo, redo, why] of [["Friend.setRecv('daliu', false)", "Friend.setRecv('daliu', true)", '对方现在没有接收'], ["Chats.setRank('hike', '大刘', '')", "Chats.setRank('hike', '大刘', '管理员')", '现在不能互相加好友'], ["Chats.setRank('hike', '大刘', ''); Friend.grant('me', true); Chats.set('hike', { hideM: 1 })", "Chats.setRank('hike', '大刘', '管理员'); Friend.grant('me', false); Chats.set('hike', { hideM: 0 })", '隐藏了成员']]) {
    await js(k, undo); await js(k, () => Friend.sent().filter(r => r.st === 'wait').forEach(r => Friend.agree(r.id))); await k.open(web ? 'web/WebContacts.html?clean=1' : 'app/NewFriends.html?clean=1'); if (web) await k.tap('新的朋友', { has: 1 }); ok((await mine(k)).includes(why), undo + await mine(k)); eq(await js(k, () => Friend.is('daliu')), false, '还是成了好友'); await js(k, redo); eq(await js(k, () => Friend.apply('daliu', 'hike', '')), '', '不能重新申请');
  }
  await js(k, () => Friend.sent().filter(r => r.st === 'wait').forEach(r => Friend.agree(r.id))); eq(await js(k, () => Friend.is('daliu')), true, '正常同意没成功');
});
test('四轮04 别人向我申请：我是管理员但不接收时失效，能接收时通过', APP, async k => {
  for (const [take, st] of [['我不接收', '已失效'], ['我可以接收', '已添加']]) { await k.open('app/NewFriends.html'); await js(k, () => Page.reset()); await k.p.reload(); await k.wait(100); await demo(k, '乙', '禁止互加', '我是管理员', take); await k.css('.k-cell:has-text("大刘") button'); const t = await row(k, '大刘'); ok(t.includes(st), take + '：' + t); if (st === '已失效') ok(t.includes('你现在没有接收'), t); }
});
test('四轮04 资料只显示返回的字段，和能不能申请分开', APP, async k => {
  const see = async (...o) => { await k.open('app/Members.html?c=hike'); await demo(k, ...o); await who(k, '大刘'); const t = await dlg(k); return [t.includes(ACC), t.includes(ID), t.includes('加为好友') && !t.includes('不能通过')].map(Number).join(''); };
  eq(await see('都为空'), '001', '允许互加、都没返回'); eq(await see('只有用户号'), '011', '只有用户号'); eq(await see('禁止互加', '都有'), '110', '禁止互加、都返回'); eq(await see('按群规则'), '000', '禁止互加'); eq(await see('乙', '禁止互加', '已授权'), '001', '有授权');
  await k.open('app/AddFriend.html?clean=1'); await k.fill('搜索账号或手机号', '13500000031'); await k.css('.k-cell:has-text("搜索「")'); ok(await k.has(ACC), '搜索结果没有账号'); eq(await see('都为空'), '001', '从搜索页带回了账号'); await js(k, () => Friend.join(['daliu'])); await who(k, '大刘').catch(() => {}); await k.open('app/Members.html?c=hike&clean=1'); await who(k, '大刘'); ok((await dlg(k)).includes(ACC) && (await dlg(k)).includes('发消息'), '好友的资料也被隐藏');
});
test('四轮04 隐藏成员：普通成员只看到群主、管理员和自己，管理员照常', APP, async k => {
  await k.open('app/Members.html?c=hike'); await demo(k, '隐藏普通成员'); ok(await k.has('老周') && await k.has('陈立') && !(await k.has('大刘')) && await k.has('隐藏了成员'), '普通成员'); await demo(k, '管理员'); ok(await k.has('大刘'), '管理员看不到');
});
test('四轮04 批量添加：单次超限、小时限频、当日额度不足都不加人；处理中不能再提交', APP, async k => {
  const go = async o => { await k.open('app/GroupInfo.html?c=hike'); await demo(k, '乙', '已授权', o); await k.tap('批量添加群成员为好友', { has: 1 }); }, none = async m => eq(await js(k, () => Friend.is('daliu') || Friend.is('meng')), false, m + '还是加上了');
  await go('单次超限'); ok(await k.has('单次最多添加 1 人') && await k.p.getByRole('button', { name: '下一步' }).isDisabled(), '单次超限'); eq(await js(k, () => Friend.addAll('hike').stop.includes('单次最多')), true, '提交时没拦'); await none('单次超限');
  for (const [o, t] of [['小时限频', '每小时最多提交 2 次'], ['当日额度不足', '今天还能加 1 人']]) { await go(o); await k.tap('下一步'); await k.tap('确认添加'); ok((await dlg(k)).includes('没有添加') && (await dlg(k)).includes(t), o + await dlg(k)); await none(o); }
  await go('一直处理中'); await k.tap('下一步'); await k.tap('确认添加'); ok((await dlg(k)).includes('正在处理') && !(await dlg(k)).includes('已添加'), '处理中'); await none('处理中'); await k.tap('先关掉'); await k.p.reload(); await k.wait(100); await k.tap('批量添加群成员为好友', { has: 1 }); ok((await dlg(k)).includes('正在处理'), '能再提交一次'); await k.tap('查看结果'); ok(await k.has('已添加 2 位好友'), '结果不对'); eq(await js(k, () => Friend.job() === undefined && Friend.is('daliu')), true, '没有完成');
});
test('四轮04 批量确认前名单变了，停下来重新看；页面写明按部署能力启用', APP, async k => {
  await k.open('app/GroupInfo.html?c=hike'); await demo(k, '乙', '已授权'); await k.tap('批量添加群成员为好友', { has: 1 }); await k.tap('下一步'); await js(k, () => Chats.kick('hike', '小孟')); await k.tap('确认添加'); ok((await dlg(k)).includes('刚刚变了'), '没停'); eq(await js(k, () => Friend.is('daliu')), false, '加上了');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await js(k, () => Adm.set('sup')); await k.open('admin/AdmFriend.html?clean=1'); ok(await k.has('按部署能力启用') && await k.has('以部署配置为准'), '没写明'); await js(k, () => Friend.setBrand('')); await k.wait(60); ok(await k.has('这个品牌没有启用') && await k.has('按部署能力启用'), '甲没写明');
});

/* ---------- 05 失效原因 ---------- */
for (const [n, steps, sent, got] of [['申请人离群', ['我已退群'], '你已经不在', '你已经不在'], ['接收人离群', ['已退群'], '对方已经不在', '对方已经不在'], ['双方离群', ['我已退群', '已退群'], '你和对方都已经不在', '你和对方都已经不在'], ['服务端没说明是谁', ['已退群', '没说明是谁'], '群成员状态已变化，申请已失效', '群成员状态已变化，申请已失效']]) test('四轮05 失效原因：' + n, APP, async k => {
  await k.open('app/Members.html?c=hike'); await demo(k, '乙', '禁止互加', '已授权'); await who(k, '大刘'); await k.tap('加为好友'); await k.tap('发送申请'); await k.open('app/NewFriends.html'); await demo(k, ...steps); await demo(k, '点同意'); const t = await mine(k), l = t.split('\n').find(x => /失效了|已失效$/.test(x)); ok(t.includes('已失效') && l.startsWith(sent), t);
  await k.css('.k-cell:has-text("孟晓") button'); ok((await row(k, '孟晓')).includes('已添加'), '搜索来的申请被影响'); await k.css('.k-cell:has-text("大刘") button'); ok((await row(k, '大刘')).includes(got), await row(k, '大刘')); eq(await js(k, () => Friend.is('daliu')), false, '还是成了好友');
});
