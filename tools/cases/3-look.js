// 第三批：深色、主色、大字版、多尺寸、公共组件、提案开关
const { test, eq, ok, APP, WEB } = require('../test.js');
const css = (k, s, p) => k.p.locator(s).locator('visible=true').first().evaluate((e, p) => getComputedStyle(e)[p], p);
const root = (k, v) => k.p.evaluate(v => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toUpperCase(), v);
const seen = (k, s) => k.p.locator(s).locator('visible=true').count();

/* ---------- 深色和主色 ---------- */
test('深色：App 主要页面都换成深色底', APP, async k => {
  for (const f of ['Main', 'Chat', 'Group', 'Contacts', 'LoginPwd', 'Wallet', 'Settings', 'Remark']) { await k.open(`app/${f}.html?clean=1&theme=dark`); const [r, g, b] = (await css(k, '.phone', 'backgroundColor')).match(/\d+/g).map(Number); ok(r + g + b < 150, f + ' 还是浅色底'); }
});
test('深色：网页聊天、后台列表和弹窗', WEB, async k => {
  for (const f of ['web/WebChat', 'web/WebContacts', 'admin/AdmUsers', 'admin/AdmWithdraw']) { await k.open(f + '.html?clean=1&theme=dark'); eq(await root(k, '--surface-card'), '#201F1B', f + ' 没换'); }
  await k.open('admin/AdmBans.html?clean=1&theme=dark'); await k.tap('解封', { first: 1 }); const [r] = (await css(k, '[role=dialog]', 'backgroundColor')).match(/\d+/g).map(Number); ok(r < 60, '弹窗还是浅色');
});
test('深色：在设置里打开后，其他页面跟着变，关掉能还原', APP, async k => {
  const pick = async v => { await k.open('app/Settings.html?clean=1'); await k.css('.k-cell:has-text("深色模式")'); await k.p.locator('[role=dialog] button', { hasText: v }).first().click(); await k.wait(80); await k.open('app/Main.html?clean=1'); };
  await pick('打开'); eq(await root(k, '--ink'), '#ECE9E1', '没有跟着变'); await pick('关闭'); eq(await root(k, '--surface-bar'), '#FBFAF6', '没有还原成暖白');
});
test('浅色基准不变：暖白、米灰、淡蓝气泡、品牌蓝、正文色', APP, async k => {
  await k.open('app/Chat.html?clean=1'); for (const [v, c] of [['--surface-bar', '#FBFAF6'], ['--surface-chat', '#F4F2EC'], ['--bubble-self', '#DCE6F3'], ['--brand', '#27508C'], ['--ink', '#24231F']]) eq(await root(k, v), c, v);
});
test('换主色只影响品牌色，警告、红包、错误色不变', APP, async k => {
  const KEEP = ['--packet', '--packet-opened', '--danger', '--danger-text', '--danger-tint', '--tag-ext-bg', '--tag-ext-ink', '--success-tint', '--warning', '--bubble-self', '--surface-bar', '--surface-page'];
  for (const th of ['light', 'dark']) { await k.open('app/ChatPacket.html?clean=1&theme=' + th); const a = [], b0 = await root(k, '--brand'); for (const v of KEEP) a.push(await root(k, v));
    for (const b of ['teal', 'violet', '%23A0522D']) { await k.open(`app/ChatPacket.html?clean=1&theme=${th}&brand=${b}`); ok(await root(k, '--brand') !== b0, b + ' 没换主色'); for (let i = 0; i < KEEP.length; i++) eq(await root(k, KEEP[i]), a[i], th + ' ' + b + ' 改动了 ' + KEEP[i]); } }
});
test('深色下二维码仍是白底深色码', APP, async k => {
  for (const f of ['MyQR', 'GroupQR', 'AddFriend', 'Invite', 'ReceiveCode']) { await k.open(`app/${f}.html?clean=1&theme=dark`); eq(await css(k, 'svg.qr', 'backgroundColor'), 'rgb(255, 255, 255)', f + ' 底色'); const c = (await k.p.locator('svg.qr [fill]:not([fill="none"])').last().evaluate(e => getComputedStyle(e).fill)).match(/\d+/g).map(Number); ok(c[0] + c[1] + c[2] < 220 || c[0] === 255, f + ' 码的颜色太浅'); }
});

/* ---------- 大字版 ---------- */
for (const w of [360, 390, 412]) test(`大字版 ${w} 宽：大和特大都不挤出屏幕`, [w, 720], async k => {
  for (const fs of [1, 1.15]) for (const f of ['Elder', 'ElderChat', 'ElderContacts', 'ElderContacts.html?do=pay', 'ElderCall', 'ElderTransfer', 'ElderSettings']) {
    await k.open('app/' + (f.includes('?') ? f + '&' : f + '.html?') + 'clean=1&fs=' + fs); ok((await k.noScroll())[0], f + ' 横向溢出');
    const bad = await k.p.evaluate(() => [...document.querySelectorAll('.phone button, .phone a, .phone h1')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || e.scrollWidth > e.clientWidth + 3); }).map(e => e.innerText)); eq(bad.join(), '', f + ' 放不下');
  }
});
test('大字版：选人转账，核对的人和金额前后一致', [360, 640], async k => {
  await k.open('app/ElderContacts.html?clean=1&do=pay&fs=1.15'); await k.css('[data-c=gu]'); ok(await k.has('转账给这个人吗'), '没有先确认是谁'); await k.tap('是，转账', { wait: 200 });
  for (const n of ['1', '2', '0']) await k.tap(n); ok(await k.has('小姑') && await k.has('120 元'), '人或金额不对'); ok(await k.inView('.e-ask b'), '矮屏幕看不到金额');
  await k.tap('下一步'); ok(await k.has('120.00 元') && await k.has('小姑') && await k.has('壹佰贰拾元'), '核对页不一致'); await k.tap('对，就是小姑'); ok(await k.has('转给 小姑') && await k.has('120.00 元'), '密码页不一致'); ok(await k.inView('.e-ask b'), '密码页看不到金额');
  for (let i = 0; i < 6; i++) await k.tap('1'); await k.wait(1000); ok(await k.has('已转给小姑 120.00 元'), '结果不一致'); await k.tap('回到聊天', { wait: 200 }); ok(await k.has('120.00 元') && await k.has('转给小姑'), '聊天里没有这一笔');
});
test('大字版：选错人能退回重选，搜不到有提示', [360, 720], async k => { await k.open('app/ElderContacts.html?clean=1&do=video'); await k.css('[data-c=son]'); await k.tap('不是，重新选'); ok(await k.has('打视频给谁？'), '没退回'); await k.fill('找人', '没有这个人'); ok(await k.has('没有找到这个人'), '没提示'); });
test('大字版：换回普通版，字号还原', APP, async k => { await k.open('app/ElderSettings.html?clean=1'); await k.tap('特大'); await k.tap('换回普通版'); await k.tap('换回普通版', { in: '[role=dialog]', wait: 250 }); eq(k.file().split('?')[0], 'Main.html', '没回普通版'); eq(await root(k, '--fs'), '1', '字号没还原'); });
test('大字版：没接入的朗读标明是演示', APP, async k => { await k.open('app/ElderChat.html?clean=1&c=son'); ok(await k.p.locator('.e-read').first().evaluate(e => e.innerText.includes('演示')), '朗读没标'); await k.open('app/ElderSettings.html?clean=1'); ok(await k.has('还没接入真实朗读'), '设置里没标'); });

/* ---------- 提案和按品牌启用 ---------- */
test('没核定的提案默认不出现在页面里', APP, async k => {
  for (const [f, t] of [['Discover', '朋友动态'], ['Me', '我的动态'], ['Security', '冻结账号'], ['Favorites', '新建笔记'], ['FriendCard', 'TA 的动态'], ['ChatInfo', '自动转文字'], ['Viewer', '识别文字']]) { await k.open(`app/${f}.html?clean=1`); ok(!(await k.has(t)), f + ' 出现了' + t); await k.open(`app/${f}.html?clean=1&proposal=1`); ok(await k.has(t), f + ' 打开提案后没有' + t); }
  await k.open('app/Group.html?clean=1'); eq(await seen(k, '.m-jie'), 0, '群接龙默认出现了'); await k.open('app/Group.html?clean=1&proposal=1'); eq(await seen(k, '.m-jie'), 1, '打开提案后没有接龙');
});
test('网页版和后台菜单默认没有提案', WEB, async k => { await k.open('admin/AdmHome.html?clean=1'); ok(!(await k.has('动态审核')) && !(await k.has('服务号')), '后台菜单有提案'); await k.open('admin/AdmHome.html?clean=1&proposal=1'); ok(await k.has('动态审核'), '打开后没有'); await k.open('web/WebChat.html?clean=1'); eq(await seen(k, 'a[href="WebMoments.html"]'), 0, '网页版有动态'); });
test('默认路径没有付款码、免密、生活缴费、刷脸', APP, async k => { for (const f of ['Main', 'Discover', 'Me', 'Wallet', 'PaySettings', 'Balance', 'ChatMore', 'RealName']) { await k.open(`app/${f}.html?clean=1`); eq(await seen(k, 'a[href^="PayCode"], a[href^="FaceCheck"]'), 0, f + ' 有入口'); for (const t of ['免密', '生活缴费', '刷脸', '付款码']) ok(!(await k.has(t)), f + ' 出现了' + t); } });
test('总览能显示和隐藏提案入口', WEB, async k => { await k.open('index.html'); await k.tap('显示提案入口'); await k.open('app/Discover.html?clean=1'); ok(await k.has('朋友动态'), '没打开'); await k.open('index.html'); await k.tap('隐藏提案入口'); await k.open('app/Discover.html?clean=1'); ok(!(await k.has('朋友动态')), '没关上'); });

/* ---------- 实名、忘记支付密码 ---------- */
test('实名：App 提交、后台驳回，App 看到原因并能重新提交，再通过', WEB, async k => {
  const send = async () => { await k.fill('姓名', '宁远'); await k.fill('证件号码', '110101199003070011'); for (const n of ['有照片的一面', '另一面']) { await k.tap(n); await k.tap('拍照'); } await k.tap('提交审核'); await k.tap('提交', { in: '[role=dialog]', wait: 800 }); ok(await k.has('正在审核'), '没有进入审核中'); };
  await k.open('app/RealName.html?clean=1'); await k.tap('提交审核'); ok(await k.has('请填写证件号码') && await k.has('请拍好证件照片'), '空着也能提交'); await send();
  await k.open('admin/AdmKyc.html?clean=1'); ok(await k.has('宁远'), '后台看不到'); ok(!(await k.has('刷脸')), '后台还有刷脸'); await k.tap('不通过'); await k.p.locator('[role=dialog] textarea').fill('请在亮的地方重拍'); await k.tap('确认不通过'); ok(await k.has('已处理：宁远'), '没有处理');
  await k.open('app/RealName.html?clean=1'); ok(await k.has('没有通过') && await k.has('请在亮的地方重拍'), 'App 没有原因'); await k.tap('修改后重新提交'); await send();
  await k.open('admin/AdmKyc.html?clean=1'); await k.tap('通过'); await k.open('app/RealName.html?clean=1'); ok(await k.has('已认证'), '通过后 App 没变');
});
test('忘记支付密码：先由客服重置，再用登录密码设新的', APP, async k => { await k.open('app/ForgotPin.html?clean=1'); ok(await k.has('客服') && await k.has('登录密码'), '没说清步骤'); ok(!(await k.has('刷脸')), '出现了刷脸'); await k.open('app/ForgotPin.html'); await k.tap('演示'); await k.tap('客服已重置'); await k.tap('收起'); await k.tap('设置新的支付密码', { wait: 250 }); eq(k.file().split('?')[0], 'SetPin.html', '没有去设新密码'); });
test('备注和分组：保存后聊天标题和分组都变', APP, async k => { await k.open('app/Remark.html?clean=1&c=lin&from=card'); await k.fill('备注名', '小雨'); await k.tap('便民'); await k.tap('保存', { wait: 250 }); ok(await k.has('小雨') && await k.has('便民'), '名片没变'); await k.open('app/Chat.html?clean=1&c=lin'); ok(await k.has('小雨'), '聊天标题没变'); });

/* ---------- 尺寸和公共组件 ---------- */
for (const [n, s] of [['1366×768', [1366, 768]], ['125% 缩放（1093×614）', [1093, 614]], ['1024×680', [1024, 680]]]) test('电脑页面 ' + n + '：不横向滚动，主要按钮看得到', s, async k => {
  for (const f of ['web/WebChat', 'web/WebContacts', 'web/WebWallet', 'admin/AdmHome', 'admin/AdmUsers', 'admin/AdmWithdraw', 'admin/AdmSettings']) { await k.open(f + '.html?clean=1'); ok((await k.noScroll())[0], f + ' 横向滚动'); } await k.open('web/WebChat.html?clean=1'); ok(await k.inView('textarea, [contenteditable]'), '看不到输入框');
});
test('公共组件：深色、主色、大字版可以一起切', [390, 844], async k => { await k.open('components/index.html'); await k.tap('深色'); await k.tap('藤紫'); await k.tap('大字版'); eq(await k.p.locator('.board[data-theme=dark][data-brand=violet][data-mode=elder]').count(), await k.p.locator('.board').count(), '有的没切'); ok((await k.noScroll())[0], '窄屏溢出'); ok(await k.p.locator('[data-kit] > *').count() > 12, '组件没显示出来'); });
test('从总览点进页面，再继续往下点', WEB, async k => {
  await k.open('index.html'); await k.p.locator('button[data-f=p]').click(); ok(await k.p.locator('.c:not([hidden]) em').first().innerText() !== '按品牌启用', '筛选不对'); await k.p.locator('button[data-f=""]').click();
  for (const [href, go, to] of [['app/Main.html', 'a[href*="Chat.html"]', 'Chat.html'], ['web/WebChat.html', 'a[href="WebContacts.html"]', 'WebContacts.html'], ['admin/AdmHome.html', 'a[href="AdmWithdraw.html"]', 'AdmWithdraw.html']]) {
    const [p] = await Promise.all([k.ctx.waitForEvent('page'), k.p.locator(`a.c[href="${href}"]`).click()]); await p.waitForLoadState(); await p.locator(go).locator('visible=true').first().click(); await p.waitForURL('**/*' + to + '*'); await p.close();
  }
});
