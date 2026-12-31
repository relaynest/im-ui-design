// 流程测试：断网、从本地文件直接打开页面，用真实点击和输入走一遍。
// 需要 Playwright（npm i -D playwright）。用法：node tools/test.js [只跑名字里带这个词的]；分组并行：PART=1/3 node tools/test.js
const { chromium } = require('playwright'), path = require('path');
const root = path.resolve(__dirname, '..'), url = p => 'file://' + root + '/' + p, only = process.argv[2] || '';
const cases = [], test = (name, size, fn) => cases.push({ name, size, fn });
const APP = [390, 844], WEB = [1366, 768];
const eq = (a, b, m) => { if (a !== b) throw Error(m + '：应为 ' + JSON.stringify(b) + '，实际 ' + JSON.stringify(a)); }, ok = (v, m) => { if (!v) throw Error(m); };
module.exports = { test, eq, ok, APP, WEB };
for (const f of require('fs').readdirSync(path.join(__dirname, 'cases')).sort()) require('./cases/' + f);

/* 页面还在排队处理（data-busy）就再等等。在这边计时，后台标签页的计时器会被浏览器放慢 */
const idle = async p => { for (let i = 0; i < 300; i++) { let on = true; try { on = await p.evaluate(() => document.documentElement.hasAttribute('data-busy')); } catch (e) { if (p.isClosed()) return; } if (!on) return; await new Promise(r => setTimeout(r, 25)); } };
/* 页面小工具 */
const kit = (p, ctx) => ({
  p, ctx, on: q => kit(q, ctx), // on：换到另一个标签页
  open: q => p.goto(url(q)).then(() => kit(p, ctx).wait(120)),
  tap: async (t, o = {}) => { const s = o.in ? p.locator(o.in) : p, exact = !o.has; for (const role of ['button', 'link', 'tab', 'radio', 'switch', 'checkbox']) { const l = s.getByRole(role, { name: t, exact }).locator('visible=true'); if (await l.count()) { await (o.first ? l.first() : l.last()).click({ force: (await l.last().getAttribute('aria-disabled')) === 'true' }); return kit(p, ctx).wait(o.wait || 60); } } throw Error('找不到按钮「' + t + '」'); },
  css: (s, w = 60) => p.locator(s).locator('visible=true').first().click().then(() => kit(p, ctx).wait(w)),
  fill: (label, v) => p.getByLabel(label, { exact: true }).locator('visible=true').last().fill(v).then(() => p.waitForTimeout(30)),
  text: () => p.evaluate(() => document.body.innerText),
  has: async t => (await p.evaluate(() => document.body.innerText)).includes(t),
  /* 后台换成另一个演示身份，走演示面板：fin 财务主管、acc 财务、sup 系统管理员、ops 运营、cs 客服 */
  as: async who => { await kit(p, ctx).open('admin/AdmHome.html'); for (const t of ['演示', { fin: '陈立（财务主管）', acc: '许静（财务）', sup: '系统管理员', ops: '阿明（运营）', cs: '小何（客服）' }[who], '收起']) await kit(p, ctx).tap(t); },
  /* 等一会儿；正在排队处理的（data-busy）等到有结果 */
  wait: ms => p.waitForTimeout(ms).then(() => idle(p)),
  /* 元素是否完整落在屏幕里 */
  inView: async s => p.locator(s).locator('visible=true').first().evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }),
  noScroll: () => p.evaluate(() => { const e = document.scrollingElement; return [e.scrollWidth <= innerWidth + 1, e.scrollHeight <= innerHeight + 1]; }),
  file: () => p.url().split('/').pop()
});
if (require.main === module) (async () => {
  const b = await chromium.launch(), [pi, pn] = (process.env.PART || '1/1').split('/').map(Number), L = cases.filter(c => c.name.includes(only)).filter((c, i) => i % pn === pi - 1), res = []; let i = 0;
  const run = async () => {
    while (i < L.length) {
      const c = L[i++], x = await b.newContext({ viewport: { width: c.size[0], height: c.size[1] }, offline: true }), p = await x.newPage(), err = [], net = [];
      p.setDefaultTimeout(4000); x.on('weberror', e => err.push(e.error().message)); x.on('request', r => { if (/^https?:/.test(r.url())) net.push(r.url()); });
      try { await c.fn(kit(p, x)); if (err.length) throw Error('页面报错：' + err[0]); if (net.length) throw Error('访问了网络：' + net[0]); res.push([c.name, '']); } catch (e) { res.push([c.name, e.message.split('\n')[0] + '（' + p.url().split('/').pop() + '）']); }
      await x.close();
    }
  };
  await Promise.all(Array.from({ length: 6 }, run)); await b.close();
  const bad = res.filter(r => r[1]); L.forEach(c => { const r = res.find(r => r[0] === c.name); console.log((r[1] ? '✗ ' : '✓ ') + c.name + (r[1] ? '\n    ' + r[1] : '')); });
  console.log(`\n共 ${res.length} 项，通过 ${res.length - bad.length} 项` + (bad.length ? `，失败 ${bad.length} 项` : '')); process.exit(bad.length ? 1 : 0);
})();
