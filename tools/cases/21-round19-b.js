// 第十九轮：窄屏或放大以后，后台菜单移到顶部，正文用整个宽度
// 这里按放大后的可用宽度开窗口：1024、1366 宽分别放大到 130%、150%。真的浏览器缩放另外跑，见 docs/checklist.md
const fs = require('fs'), path = require('path');
const { test, ok, eq, WEB } = require('../test.js');
const { js, DLG } = require('../topup-kit.js');
const PAGE = 'AdmAdmins', TABS = ['管理员', '登录保护', 'IP 名单', '我的二次验证', '权限说明'], SIZE = [[1024, 680], [788, 523], [683, 453], [1366, 768], [1051, 591], [911, 512]];
const go = async (k, who, f, q = '') => { await k.open('admin/AdmHome.html?clean=1'); await js(k, w => Adm.set(w), who); await k.open('admin/' + f + '.html?clean=1' + q); };
const wide = k => js(k, () => document.scrollingElement.scrollWidth - innerWidth), btn = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last();
const box = (k, s) => js(k, s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, s);
/* 左右都在屏幕里 */
const inside = e => e.evaluate(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1; });
for (const [w, h] of SIZE) for (const th of ['light', 'dark']) test('十九轮02 管理员和登录安全 ' + w + '×' + h + '（' + (th === 'dark' ? '深色' : '浅色') + '）：五个页签都点得到，整页不超宽，添加管理员能打开和取消', [w, h], async k => {
  await go(k, 'sup', PAGE, '&theme=' + th); ok(await wide(k) <= 0, '整页超宽'); const rail = await box(k, '.adm-rail'), main = await box(k, 'main');
  if (w <= 860) { eq([rail[0], rail[2], main[0], main[2]].join(), [0, w, 0, w].join(), '菜单和正文没有占满宽度'); ok(main[1] >= rail[3] - 1, '菜单不在上面'); ok(rail[3] < 80, '菜单太高：' + rail[3]); } else eq([rail[2], main[0], main[2]].join(), [212, 212, w].join(), '左边的菜单');
  const tab = t => k.p.getByRole('tab', { name: t, exact: true }); for (const t of TABS) { const b = tab(t); ok(await inside(b), t + ' 被裁掉'); await b.click(); await k.wait(30); ok(await wide(k) <= 0, t + '：整页超宽'); } await tab(TABS[0]).click();
  for (const how of ['Escape', '取消']) { await btn(k, '添加管理员').click(); await k.wait(60); const d = k.p.locator(DLG).last(); ok(await inside(d), '弹窗超出屏幕'); if (how === '取消') await d.getByRole('button', { name: '取消', exact: true }).click(); else await k.p.keyboard.press(how); await k.wait(60); eq(await k.p.locator(DLG).count(), 0, how + ' 没关掉'); }
});
const FILES = fs.readdirSync(path.join(__dirname, '../../admin')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
for (const [w, h] of [[683, 453], [788, 523]]) test('十九轮02 后台每一页 ' + w + '×' + h + ' 都不整页超宽', [w, h], async k => { await go(k, 'sup', 'AdmHome'); const bad = []; for (const f of FILES) { await k.open('admin/' + f + '.html?clean=1'); const n = await wide(k); if (n > 0) bad.push(f + ' ' + n); } eq(bad.join('，'), '', '超宽的页面'); });
for (const [w, h] of [[683, 453], [788, 523]]) test('十九轮02 ' + w + '×' + h + ' 的全部菜单：系统管理员每一项都打得开，键盘也能打开菜单', [w, h], async k => {
  await go(k, 'sup', 'AdmHome'); const more = k.p.locator('.adm-more'), show = async () => { if (await more.getAttribute('aria-expanded') === 'false') await more.click(); await js(k, () => document.querySelectorAll('.adm-rest[aria-expanded=false]').forEach(b => b.click())); await k.wait(40); };
  await more.focus(); await k.p.keyboard.press('Enter'); await k.wait(40); ok(await k.p.locator('.adm-links').isVisible(), '键盘打不开'); await show(); const all = await js(k, () => [...document.querySelectorAll('.adm-links a')].filter(a => a.offsetParent).map(a => a.getAttribute('href'))); ok(all.length >= 24, '只有 ' + all.length + ' 项');
  for (const f of all) { await show(); const a = k.p.locator('.adm-links a[href="' + f + '"]'); await a.scrollIntoViewIfNeeded(); ok(await inside(a), f + ' 被裁掉'); await a.click(); await k.p.waitForLoadState(); await k.wait(20); eq((await k.file()).split('?')[0], f, '打开的页面'); }
});
