// 第三轮 01 到 04。两个标签页共用同一份本地数据，和真实浏览器一样
const { test, eq, ok, APP, WEB } = require('../test.js');
const DLG = '[role=dialog]';
/* 在同一个浏览器里再开一个标签页，操作方法和 k 一样 */
const tab = async (k, size) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (size) await p.setViewportSize({ width: size[0], height: size[1] }); return k.on(p); };
const dlg = k => k.p.locator(DLG).last().innerText();
const pin = async (k, v) => { await k.p.bringToFront(); for (const c of v) { if (await k.p.locator('.k-pin .k-keys').count()) await k.tap(c, { in: '.k-pin' }); else { await k.p.locator('.k-pin input').first().fill(v); break; } } await k.wait(60); };
const webTo = async (k, kind, yuan) => { await k.open('web/WebChat.html?clean=1&c=mom'); await k.tap(kind, { in: '.w-tools' }); await k.fill('金额（元）', String(yuan)); await k.tap('下一步'); await k.tap('确认，去付款'); ok((await dlg(k)).includes('输入支付密码'), '没有到输密码'); };
const webPay = async (k, v) => { await pin(k, v); await k.tap('付款', { wait: 120 }); };
const appTo = async (k, page, yuan) => { await k.open('app/' + page + '.html?clean=1&c=mom&a=' + yuan); await k.css(page === 'Transfer' ? '.k-btn:has-text("转账"), button:has-text("转账")' : 'button:has-text("塞钱")'); await k.tap('确认，去付款'); ok((await dlg(k)).includes('输入支付密码'), '没有到输密码'); };
const lockWeb = async k => { await webTo(k, '转账', 31); for (let i = 0; i < 4; i++) await webPay(k, '000000'); ok((await dlg(k)).includes('支付密码已锁定'), '没有锁定'); };
const data = k => k.p.evaluate(() => { const d = JSON.parse(localStorage.getItem('im-ui-demo') || '{}'); return { n: (d.orders || []).length, pend: !!d.pending, bal: (d.pay || {}).balance ?? 128650, wd: (d.wds || []).length }; });
/* 锁定后停在这一步的旧页面：显示锁定、有剩余时间和找回入口，没有新单号、不扣钱、不进聊天 */
const stopped = async (k, n, find = '忘记密码') => { await k.p.bringToFront(); await k.wait(80); const t = await dlg(k); ok(t.includes('支付密码已锁定') && /大约 (29|30) 分钟/.test(t), '旧页面没有停下：' + t); ok(t.includes(find), '没有找回入口'); eq(await k.p.locator('.k-pin').count(), 0, '还能输密码'); eq(JSON.stringify(await data(k)), JSON.stringify({ n, pend: false, bal: 128650, wd: 0 }), '数据变了'); };

test('三轮01 两个网页标签：一边锁定，另一边的转账和红包都付不出去', WEB, async k => {
  const b = await tab(k), c = await tab(k); await webTo(b, '转账', 43); await webTo(c, '发红包', 8.8); await lockWeb(k); await stopped(b, 0); await stopped(c, 0);
  await b.tap('忘记密码'); ok(await b.has('忘记支付密码'), '找回入口没反应'); await b.open('web/WebChat.html?clean=1&c=mom'); eq(await b.p.locator('.m-money:has-text("43.00")').count(), 0, '聊天里多了一条'); await b.open('web/WebWallet.html?clean=1'); ok(await b.has('1,286.50'), '余额变了');
});
test('三轮01 没收到通知的旧页面，最后提交时也会重新检查', WEB, async k => {
  // 挡住标签页之间的通知，模拟后台标签页还停在旧画面
  const b = await tab(k); await b.p.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation(), true)); await webTo(b, '转账', 43); await pin(b, '123456'); await lockWeb(k); await b.p.bringToFront(); ok((await dlg(b)).includes('输入支付密码'), '这一步应该还停在旧画面'); await b.tap('付款'); await b.wait(900); await stopped(b, 0);
});
test('三轮01 网页锁定，App 的转账、红包、提现同时停下', WEB, async k => {
  const a = await tab(k, APP), b = await tab(k, APP), c = await tab(k, APP); await appTo(a, 'Transfer', 43); await appTo(b, 'SendPacket', 43); await c.open('app/Withdraw.html?clean=1'); await c.p.evaluate(() => Payout.set({ st: 'done' })); await c.p.reload(); await c.wait(100); await c.tap('提现 500.00 元'); await c.tap('确认提现'); ok((await dlg(c)).includes('输入支付密码'), '提现没有到输密码');
  await lockWeb(k); await stopped(a, 0); await stopped(b, 0); await stopped(c, 0); ok((await dlg(c)).includes('没有提交提现'), '提现没说明');
});
test('三轮01 App 提现输错锁定，网页提现和转账也停下', APP, async k => {
  await k.open('app/Withdraw.html?clean=1'); await k.p.evaluate(() => Payout.set({ st: 'done' })); const w = await tab(k, WEB), t = await tab(k, WEB); await webTo(t, '转账', 43); await w.open('web/WebWallet.html?clean=1'); await w.tap('提现', { in: '.ww-bal' }); if (await w.p.getByRole('button', { name: '再提一笔' }).count()) await w.tap('再提一笔'); await w.tap('下一步'); await w.tap('确认，输支付密码');
  await k.p.bringToFront(); await k.p.reload(); await k.wait(100); await k.tap('提现 500.00 元'); await k.tap('确认提现'); for (let i = 3; i > 0; i--) { await pin(k, '000000'); ok(await k.has('还能再试 ' + i + ' 次'), '次数不对'); } await pin(k, '000000'); await stopped(k, 0); await stopped(w, 0); await stopped(t, 0);
});
test('三轮01 锁定时，没查清的那笔仍能查；到时间后自动解除', WEB, async k => {
  await k.p.clock.install(); const go = ms => k.p.clock.runFor(ms); await k.open('web/WebChat.html?c=mom'); await k.tap('演示'); await k.tap('超时，再查成功'); await k.tap('收起'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '20'); await k.tap('下一步'); await k.tap('确认，去付款'); await pin(k, '123456'); await k.tap('付款'); await go(800); ok(await k.has('结果暂未确认'), '没有到待确认');
  await k.p.evaluate(() => PayPin.put('locked')); await k.tap('查询这笔'); await go(800); ok(await k.has('转账已发出'), '锁定后不能查原来那笔'); await k.tap('完成');
  await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '21'); await k.tap('下一步'); await k.tap('确认，去付款'); ok(await k.has('支付密码已锁定'), '锁定期间能付'); await go(10 * 60e3); ok(/大约 (19|20) 分钟/.test(await dlg(k)), '剩余时间没有变少'); await go(21 * 60e3); ok(!(await k.has('支付密码已锁定')) && await k.has('核对付款'), '到时间没有解除');
  await k.tap('确认，去付款'); await pin(k, '123456'); await k.tap('付款'); await go(800); ok(await k.has('结果暂未确认') || await k.has('转账已发出'), '解除后不能付');
});
test('三轮01 修改支付密码也算次数；重新设好密码后解除锁定', APP, async k => {
  await k.open('app/SetPin.html?clean=1'); const six = async v => { for (const c of v) await k.tap(c); }; await six('000000'); ok(await k.has('还能再试 3 次'), '没有计次'); await k.p.evaluate(() => PayPin.put('locked')); await k.p.reload(); await k.wait(80); await six('123456'); ok(await k.has('支付密码已锁定') && await k.has('输入现在的支付密码'), '锁定后还能改密码');
  await k.open('app/SetPin.html?clean=1&start=new'); await six('258013'); await six('258013'); await k.open('app/PaySettings.html?clean=1'); ok(await k.has('账户已受保护'), '设好后还锁着');
});

/* ---------- 02 验证码 ---------- */
const err = k => k.p.locator('.k-err').allInnerTexts().then(l => l.join('｜'));
test('三轮02 换手机号：没获取、字母、不够六位、输错、过期都有提示', APP, async k => {
  await k.open('app/ChangePhone.html'); const go = async v => { if (v != null) await k.fill('验证码', v); await k.tap('换成新手机号'); return err(k); };
  await k.fill('新手机号', '13800000000'); ok((await go('abcdef')).includes('请先获取验证码'), '没获取也能换'); await k.tap('获取验证码'); eq(await k.p.getByLabel('验证码', { exact: true }).inputValue(), '', '重新获取后旧内容还在'); ok((await go('abcdef')).includes('只能填数字'), '字母也能换'); ok((await go('12345')).includes('6 位'), '五位也能换'); ok((await go('000000')).includes('验证码不对'), '输错没提示');
  await k.tap('演示'); await k.tap('已过期'); await k.tap('收起'); ok((await go('246810')).includes('过期'), '过期没提示'); ok(!(await k.has('手机号已换好')), '换成功了');
});
test('三轮02 换了手机号，旧验证码作废；重新获取后能换好', APP, async k => {
  await k.open('app/ChangePhone.html?clean=1'); await k.fill('新手机号', '13800000000'); await k.tap('获取验证码'); ok(/\d+ 秒/.test(await k.text()), '没有倒计时'); await k.fill('验证码', '246810'); await k.fill('新手机号', '13900000000'); eq(await k.p.getByLabel('验证码', { exact: true }).inputValue(), '', '旧验证码还在'); ok((await err(k)).includes('请重新获取'), '没有说明'); await k.fill('验证码', '246810'); await k.tap('换成新手机号'); ok(!(await k.has('手机号已换好')), '旧验证码还能用');
  await k.tap('获取验证码'); await k.fill('验证码', '２４６８１０'); await k.tap('换成新手机号'); ok(await k.has('手机号已换好') && await k.has('139＊＊＊＊0000'), '正常路径走不通'); await k.tap('完成', { wait: 200 }); ok(await k.has('139＊＊＊＊0000'), '账号与安全没有跟着变'); await k.open('app/ChangePhone.html?clean=1'); eq(await k.p.getByLabel('验证码', { exact: true }).inputValue(), '', '换好后验证码还留着');
});
test('三轮02 注册、找回、网页短信登录用同一条规则', APP, async k => {
  await k.open('app/RegisterSms.html?clean=1'); await k.fill('手机号', '13700000000'); await k.fill('验证码', '123456'); await k.tap('注册'); ok((await err(k)).includes('请先获取验证码'), '注册没拦'); await k.open('app/Recover.html?clean=1'); await k.fill('手机号', '13700000000'); await k.fill('验证码', '123456'); await k.fill('新密码', 'abcd12345'); await k.tap('改密码'); ok((await err(k)).includes('请先获取验证码'), '找回没拦'); await k.tap('获取验证码'); await k.fill('验证码', '123456'); await k.tap('改密码'); ok(await k.has('新密码已设好'), '找回走不通');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('web/WebLogin.html?clean=1'); await k.tap('短信登录'); await k.fill('手机号', '13700000000'); await k.fill('短信验证码', '123456'); await k.tap('登录'); ok((await err(k)).includes('请先获取验证码'), '网页登录没拦'); await k.tap('获取验证码'); await k.fill('短信验证码', '123456'); await k.tap('登录'); ok(await k.has('登录成功'), '网页登录走不通');
});

/* ---------- 03 群成员身份 ---------- */
const me = async (k, r, ...x) => { await k.tap('演示'); for (const t of [r, ...x]) await k.tap(t); await k.tap('收起'); };
const row = (k, n) => k.p.locator('.k-cells').last().locator(`.k-cell:has-text("${n}")`).first().innerText();
test('三轮03 设管理员后，标识、人数、菜单一起变；取消、重新进入也对', APP, async k => {
  await k.open('app/Members.html?c=hike'); await me(k, '群主'); ok((await row(k, '我')).includes('群主') && !(await row(k, '老周')).includes('群主'), '出现两位群主'); await k.css('.k-cell:has-text("安然")'); await k.tap('设为管理员'); ok((await row(k, '安然')).includes('管理员'), '列表没有标识'); await k.css('.k-cell:has-text("安然")'); { const t = await dlg(k); ok(t.includes('取消管理员') && !t.includes('设为管理员'), '菜单没变'); }; await k.p.keyboard.press('Escape');
  await k.open('app/GroupAdmin.html?c=hike'); ok((await k.p.locator('.k-cell:has-text("管理员")').last().innerText()).includes('2 人'), '管理员人数没变'); ok(/^群主\s*我$/m.test((await k.p.locator('.k-cell').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()).join('\n')), '群主显示不一致'); await k.open('app/GroupInfo.html?c=hike'); ok(await k.has('群主：我'), '群设置里的群主不一致');
  await k.open('app/Members.html?c=family'); ok(!(await row(k, '小杰')).includes('管理员') && (await row(k, '爸爸')).includes('群主'), '串到别的群'); await k.open('app/Members.html?c=hike'); await k.css('.k-cell:has-text("安然")'); await k.tap('取消管理员'); ok(!(await row(k, '安然')).includes('管理员'), '取消后标识还在'); await k.open('app/GroupAdmin.html?c=hike'); ok((await k.p.locator('.k-cell:has-text("管理员")').last().innerText()).includes('1 人'), '取消后人数没变');
});
test('三轮03 操作时权限被收回：不生效，页面回到普通成员', APP, async k => {
  await k.open('app/Members.html?c=hike'); await me(k, '群主', '刚被取消'); await k.css('.k-cell:has-text("安然")'); await k.tap('设为管理员'); ok(await k.has('没有操作成功'), '没有说明'); await k.tap('知道了'); ok(!(await row(k, '安然')).includes('管理员'), '没权限也改了'); ok((await row(k, '老周')).includes('群主') && !(await row(k, '我')).includes('群主'), '身份没有回到原来'); await k.open('app/GroupAdmin.html?c=hike'); ok(await k.has('没有权限'), '还能进群管理');
});
test('三轮03 新管理员只能由群主管；转让群主后只有一位群主，网页版一致', APP, async k => {
  await k.open('app/Members.html?c=hike'); await me(k, '群主'); await k.css('.k-cell:has-text("安然")'); await k.tap('设为管理员'); await me(k, '管理员'); await k.css('.k-cell:has-text("安然")'); ok(await k.has('没有权限管理 管理员'), '管理员能管管理员'); await k.p.keyboard.press('Escape'); await me(k, '群主'); await k.css('.k-cell:has-text("林晓雨")'); await k.tap('转让群主'); await k.tap('转让'); const t = await k.p.locator('.k-cells').last().innerText(); eq(t.split('群主').length - 1, 1, '群主不是一位'); ok((await row(k, '林晓雨')).includes('群主') && !(await row(k, '我')).includes('群主'), '没有转过去');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('web/WebChat.html?c=hike&clean=1'); await k.tap('查看和管理成员', { has: 1 }); ok((await row(k, '林晓雨')).includes('群主') && (await row(k, '安然')).includes('管理员'), '网页版不一致');
});
test('三轮03 移出成员后人数跟着变；入群申请按群分开', APP, async k => {
  await k.open('app/Members.html?c=hike'); await me(k, '群主'); await k.css('.k-cell:has-text("大刘")'); await k.tap('移出群聊', { has: 1 }); await k.tap('移出'); ok(await k.has('群成员（35）'), '人数没变'); await k.tap('入群申请', { has: 1 }); await k.tap('同意', { first: 1 }); await k.open('app/GroupAdmin.html?c=hike'); ok(await k.has('2 人待处理'), '申请数没变'); await k.open('app/GroupAdmin.html'); ok(await k.has('3 人待处理'), '申请串到别的群');
});

/* ---------- 04 验证码一行留够空间 ---------- */
const room = k => k.p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'), e = [...document.querySelectorAll('input')].find(i => /验证码$/.test(i.getAttribute('aria-label')) && i.maxLength === 6), s = getComputedStyle(e), w = t => { c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return c.measureText(t).width; }, b = e.closest('.k-field').querySelector('.au-get').getBoundingClientRect(), hint = e.closest('.k-field').querySelector('.k-hint, .k-err').getBoundingClientRect(); return { box: e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), tip: w(e.placeholder), six: w('888888'), font: parseFloat(s.fontSize), btn: [b.width, b.height], right: b.right, hint: hint.left >= 0 && hint.right <= innerWidth, W: innerWidth }; });
for (const theme of ['light', 'dark']) test(`三轮04 验证码一行在 360、390、412 宽、特大字、${theme === 'dark' ? '深' : '浅'}色下都放得下`, [360, 720], async k => {
  for (const w of [360, 390, 412]) for (const [u, tel] of [['ChangePhone', '新手机号'], ['RegisterSms', '手机号'], ['Recover', '手机号']]) {
    await k.p.setViewportSize({ width: w, height: 760 }); await k.open(`app/${u}.html?clean=1&fs=1.3&theme=${theme}`); const at = u + ' ' + w, fits = async n => { const r = await room(k); ok(r.box >= r.tip * 1.08 && r.box >= r.six * 1.08, `${at} ${n}：可用 ${r.box}，提示 ${r.tip}，六位数字 ${r.six}`); ok(r.font >= 20 && r.btn[1] >= 44 && r.btn[0] >= 44 && r.right <= r.W && r.hint, `${at} ${n}：字号、按钮或说明不对 ` + JSON.stringify(r)); };
    await fits('空着'); await k.fill(tel, '13700000000'); ok(await k.p.getByLabel(tel, { exact: true }).evaluate(e => { const c = document.createElement('canvas').getContext('2d'), s = getComputedStyle(e); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return c.measureText(e.value).width * 1.05 <= e.clientWidth; }), at + '：手机号显示不全'); await k.tap('获取验证码'); await fits('倒计时'); await k.fill('验证码', '000000'); await k.tap(u === 'ChangePhone' ? '换成新手机号' : u === 'Recover' ? '改密码' : '注册'); ok((await err(k)).includes('验证码不对'), at + '：没有报错'); await fits('出错');
  }
});
