// 断网逐页打开：查脚本报错、裂图、空白、访问网络、横向溢出、文字被挤出或截断。需要 Playwright。
// 用法：node tools/open.js 宽x高 目录[,目录] [网址参数]，例如 node tools/open.js 360x720 app "fs=1.3&theme=dark"
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), [size = '390x844', dirs = 'app,web,admin', q = ''] = process.argv.slice(2), [W, H] = size.split('x').map(Number);
const pages = dirs.split(',').flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html') && !/^(Spec|Logo)/.test(f)).map(f => d + '/' + f));
const look = () => {
  const o = [], d = document.scrollingElement; if (d.scrollWidth > innerWidth + 1) o.push('整页横向溢出 ' + d.scrollWidth);
  document.querySelectorAll('img').forEach(m => { if (m.complete && !m.naturalWidth) o.push('裂图 ' + m.getAttribute('src')); });
  if (document.body.innerText.trim().length < 4) o.push('空白页');
  const box = document.querySelector('.phone'), scr = e => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX) && p !== box) return 1; return 0; };
  if (box) { const r = box.getBoundingClientRect(); for (const e of box.querySelectorAll('*')) { if (e.closest('svg,.k-demo-p')) continue; const b = e.getBoundingClientRect(); if (b.width && b.height && (b.right > r.right + 1 || b.left < r.left - 1) && !scr(e)) { o.push('超出屏幕：' + (e.innerText || e.className || e.tagName).slice(0, 16)); break; } } }
  for (const e of document.querySelectorAll('button, a, h1, h2, label, td, th')) { const s = getComputedStyle(e); if (e.clientWidth && s.textOverflow !== 'ellipsis' && /hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2) o.push('文字截断：' + e.innerText.slice(0, 16)); }
  for (const e of document.querySelectorAll('button, .k-btn, .k-tag')) { if (e.closest('svg,.m-rd') || !e.clientHeight || !e.innerText || getComputedStyle(e).display === 'inline') continue; if (e.scrollHeight > e.clientHeight + 6 || (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflowX === 'visible')) o.push('按钮装不下：' + e.innerText.replace(/\s+/g, ' ').slice(0, 16)); }
  // 各系统的字体宽窄不同，留 8% 的余量
  const cv = document.createElement('canvas').getContext('2d');
  for (const e of document.querySelectorAll('input[placeholder]')) { if (!e.clientWidth || e.value) continue; const s = getComputedStyle(e); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; if (cv.measureText(e.placeholder).width * 1.08 > e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1) o.push('提示文字装不下：' + e.placeholder.slice(0, 20)); }
  return [...new Set(o)];
};
(async () => {
  const b = await chromium.launch(); let i = 0, n = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    const c = await b.newContext({ viewport: { width: W, height: H }, offline: true }), p = await c.newPage(); let cur; const say = m => { n++; console.log(cur, m); };
    p.on('pageerror', e => say('报错 ' + e.message)); p.on('request', r => /^https?:/.test(r.url()) && say('访问网络 ' + r.url()));
    while (i < pages.length) { cur = pages[i++]; await p.goto('file://' + root + '/' + cur + '?clean=1&' + q); await p.waitForTimeout(130); (await p.evaluate(look)).forEach(say); }
  }));
  await b.close(); console.log(size, q, pages.length + ' 页，' + (n ? n + ' 处问题' : '没有问题')); process.exit(n ? 1 : 0);
})();
