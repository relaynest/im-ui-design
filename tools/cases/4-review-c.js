// 独立复审 12、13。只用键盘和真实点击，断言焦点在哪、按钮点不点得到
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, t) => { await k.tap('演示'); await k.tap(t); await k.tap('收起'); };
const where = k => k.p.evaluate(() => { const a = document.activeElement, d = [...document.querySelectorAll('[role=dialog]')].filter(e => e.getClientRects().length).pop(); return { in: !!d && d.contains(a), n: (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 20), body: a === document.body, dlg: !!d }; });
/* 按 n 次 Tab（或 Shift+Tab），焦点一次都不能离开弹窗，而且要转回开头 */
const loop = async (k, name, n = 14) => { for (const key of ['Tab', 'Shift+Tab']) { const seen = []; for (let i = 0; i < n; i++) { await k.p.keyboard.press(key); const w = await where(k); ok(w.in, `${name}：${key} 第 ${i + 1} 次焦点跑到「${w.n}」`); seen.push(w.n); } ok(new Set(seen).size < n, name + '：没有转圈'); } };
/* 背后的东西点不到也进不去 */
const sealed = async (k, sel) => { ok(await k.p.locator(sel).first().evaluate(e => !!e.closest('[inert]')), '背后还能操作：' + sel); await k.p.locator(sel).first().evaluate(e => e.focus()); await k.wait(30); ok((await where(k)).in, '背后还能拿到焦点'); };
const pin = async k => { await k.p.locator('.k-pin input').first().fill('123456'); await k.wait(60); };
const esc = async (k, ms = 80) => { await k.p.keyboard.press('Escape'); await k.wait(ms); };

for (const [w, h] of [WEB, [820, 768]]) test(`复审12 网页转账 ${w}×${h}：每一步焦点都在弹窗里转，关掉回到转账按钮`, [w, h], async k => {
  await k.open('web/WebChat.html?clean=1&c=mom'); const b = k.p.locator('.w-tools [aria-label=转账]'); await b.focus(); await k.p.keyboard.press('Enter'); await k.wait(80);
  ok((await where(k)).in, '打开后焦点没进弹窗'); await sealed(k, '.w-foot textarea'); await sealed(k, '.rail a'); await loop(k, '填金额');
  await k.fill('金额（元）', '12.34'); await k.tap('下一步'); ok((await where(k)).in, '换一步后焦点掉了'); await loop(k, '核对'); await k.tap('确认，去付款'); await loop(k, '输密码');
  await k.tap('关闭'); const a = await where(k); ok(!a.dlg && a.n === '转账', '没有回到转账按钮，在「' + a.n + '」'); ok(!(await k.p.locator('[inert]').count()), '背后没有恢复');
});
test('复审12 正在提交和查询时按 Esc 关不掉，原单还在', WEB, async k => {
  await k.open('web/WebChat.html?c=mom'); await demo(k, '超时，再查成功'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '37.28'); await k.tap('下一步'); await k.tap('确认，去付款'); await pin(k); await k.tap('付款', { wait: 60 });
  await esc(k); ok(await k.has('正在提交'), '提交中被 Esc 关了'); ok((await where(k)).in, '提交时焦点掉到背后'); await k.wait(850); ok(await k.has('结果暂未确认'), '没有到待确认'); await loop(k, '待确认'); const id = (await k.text()).match(/SAMPLE\d+/)[0];
  await k.tap('查询这笔', { wait: 60 }); await esc(k); ok((await where(k)).dlg, '查询中被 Esc 关了'); await k.wait(900); ok(await k.has('转账已发出') && await k.has(id), '不是原来那笔'); await esc(k); eq(await k.p.locator('.m-money:has-text("37.28")').count(), 1, '聊天里不是一条');
});
test('复审12 待确认时按 Esc 收起，再点转账还是原来那笔', WEB, async k => {
  await k.open('web/WebChat.html?c=mom'); await demo(k, '超时，再查成功'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '37.28'); await k.tap('下一步'); await k.tap('确认，去付款'); await pin(k); await k.tap('付款', { wait: 900 }); const id = (await k.text()).match(/SAMPLE\d+/)[0];
  await esc(k); ok(!(await where(k)).dlg, 'Esc 没有收起'); eq((await where(k)).n, '转账', '焦点没有回到转账按钮'); await k.tap('转账', { in: '.w-tools' }); ok(await k.has(id) && await k.has('37.28'), '原单丢了'); eq(await k.p.getByLabel('金额（元）').count(), 0, '能重新填金额');
});
test('复审12 查找、确认框、后台弹窗也一样', WEB, async k => {
  await k.open('web/WebChat.html?clean=1&c=mom'); await k.p.getByRole('button', { name: '查找聊天记录' }).last().focus(); await k.p.keyboard.press('Enter'); await k.wait(80); await loop(k, '查找聊天记录', 30); await esc(k); eq((await where(k)).n, '查找聊天记录', '没有回到原按钮');
  await k.open('web/WebWallet.html?clean=1'); await k.tap('充值', { in: '.ww-bal' }); await loop(k, '充值', 20); await esc(k); eq((await where(k)).n, '充值', '没有回到充值');
  await k.as('sup'); await k.open('admin/AdmFeatures.html?clean=1'); await k.tap('个人转账'); await k.tap('保存修改'); await loop(k, '后台保存'); await esc(k); ok(!(await where(k)).dlg && await k.p.getByRole('switch', { name: '个人转账' }).isVisible(), '确认框没关'); ok(!(await k.has('已保存')), 'Esc 等于保存了');
});
test('复审12 提示和演示面板不受影响，关掉后背后能正常用', WEB, async k => {
  await k.open('web/WebChat.html?c=mom'); await k.tap('转账', { in: '.w-tools' }); await k.tap('演示'); await k.tap('超时，再查没付'); await k.tap('收起'); await esc(k); ok(!(await where(k)).dlg, '没关掉'); await k.fill('输入消息', '还能打字'); await k.tap('发送'); ok(await k.has('还能打字'), '背后不能用了');
});

/* ---------- 13 小屏特大字 ---------- */
const RULE = '4 到 40 位，可以只用数字';
/* 说明整段在屏幕里，没有被裁 */
const readable = async (k, t, n) => { const r = await k.p.locator('.k-hint', { hasText: t }).first().evaluate(e => { const b = e.getBoundingClientRect(); return { cut: e.scrollWidth > e.clientWidth + 1, l: b.left, r: b.right, t: b.top, b: b.bottom, W: innerWidth, H: innerHeight }; }); ok(!r.cut && r.l >= 0 && r.r <= r.W && r.t >= 0 && r.b <= r.H, n + '：规则看不全 ' + JSON.stringify(r)); };
for (const fs of [1, 1.15, 1.3]) test(`复审13 注册 360×720 字号 ${fs}：空着、输入后、出错后、键盘弹起都看得到账号规则`, [360, 720], async k => {
  await k.open('app/Register.html?clean=1&fs=' + fs); await readable(k, RULE, '空着'); await k.p.getByLabel('账号').click(); await k.fill('账号', '12'); await readable(k, RULE, '输入后'); await k.tap('注册'); ok(await k.has('账号为 4 到 40 位'), '没有报错'); await k.p.locator('.k-body').evaluate(e => { e.scrollTop = 0; }); await readable(k, RULE, '出错后');
  await k.p.getByLabel('账号').click(); await k.p.setViewportSize({ width: 360, height: 400 }); await k.wait(150); await readable(k, RULE, '键盘弹起'); ok(await k.inView('.k-field input'), '输入框被挡住'); await k.p.setViewportSize({ width: 360, height: 720 }); await k.fill('账号', '12345678'); await k.tap('注册'); eq(await k.p.locator('.k-field.bad input[aria-label=账号]').count(), 0, '纯数字账号被拦');
});
test('复审13 360×720 特大：登录注册各页的提示文字都装得下', [360, 720], async k => {
  for (const u of ['Login', 'LoginPwd', 'Register', 'RegisterSms', 'Recover', 'ChangePhone', 'AddCard', 'Group']) { await k.open(`app/${u}.html?clean=1&fs=1.3`); const bad = await k.p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); return [...document.querySelectorAll('input[placeholder]')].filter(e => { const s = getComputedStyle(e); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return e.clientWidth && !e.value && c.measureText(e.placeholder).width * 1.08 > e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1; }).map(e => e.placeholder); }); eq(bad.length, 0, u + '：' + bad); }
});
/* 从中心上下左右各走 23 像素，点到的还是它 */
const hit = async (k, loc, n, side = 23) => { await loc.scrollIntoViewIfNeeded(); const r = await loc.evaluate((e, d) => { const b = [...e.getClientRects()].pop(), x = b.left + b.width / 2, y = b.top + b.height / 2, own = (dx, dy) => { const t = document.elementFromPoint(x + dx, y + dy); return !!t && (e === t || e.contains(t)); }; return [own(0, -d), own(0, d), own(-Math.min(d, 23), 0), own(Math.min(d, 23), 0)]; }, side); ok(r.every(Boolean), n + ' 能点到的地方太小（上下左右 ' + r + '）'); };
for (const [w, fs] of [[390, 1], [360, 1.3]]) test(`复审13 触控留白 ${w} 字号 ${fs}：协议、显示密码、搜索、语音`, [w, 780], async k => {
  const q = '?clean=1&fs=' + fs; await k.open('app/Register.html' + q); await hit(k, k.p.getByRole('link', { name: '用户协议' }), '用户协议', 20); await hit(k, k.p.getByRole('link', { name: '隐私政策' }), '隐私政策', 20); await hit(k, k.p.locator('.au-get').first(), '显示密码'); await k.p.getByRole('link', { name: '隐私政策' }).click(); await k.wait(80); ok(await k.has('正文由法务提供'), '打不开协议'); await k.tap('返回'); ok(!(await k.p.locator('.k-agree input').isChecked()), '点链接把勾选框也点了');
  await k.open('app/Search.html' + q); await k.fill('搜索', '鲈鱼'); await hit(k, k.p.locator('.k-search button').first(), '清空搜索', 21); await k.open('app/Chat.html?c=mom&clean=1&fs=' + fs); await hit(k, k.p.locator('.m-voice').last(), '语音消息'); await hit(k, k.p.getByRole('button', { name: '切换到语音' }), '语音按钮', 21);
});
