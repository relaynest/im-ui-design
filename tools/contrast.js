// 对比度检查：逐页算文字和底色的对比度，低于 4.5（大字 3）就列出来。需要 Playwright。
// 用法：node tools/contrast.js [网址参数，如 theme=dark&brand=teal] [目录…]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), q = process.argv[2] || '', dirs = process.argv.slice(3).length ? process.argv.slice(3) : ['app', 'web', 'admin'];
const pages = dirs.flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html') && !/^(Spec|Logo)/.test(f)).map(f => d + '/' + f));
const scan = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const out = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement, t = n.data.trim(); if (!t || !e || e.closest('script,style,template,svg,option,[disabled],[aria-disabled=true],.off,[aria-hidden=true]')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity < .9) continue;
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (at && !e.contains(at) && !at.contains(e)) continue;
    let bg = null, skip = 0; const st = []; for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.backgroundImage !== 'none' || p.classList.contains('k-switch')) { skip = 1; break; } const b = rgb(c.backgroundColor); if (b[3] > 0) st.push(b); if (b[3] > .99) break; if (c.position === 'absolute' && !b[3] && p.previousElementSibling && p.previousElementSibling.tagName === 'IMG') { skip = 1; break; } }
    if (skip || !st.length) continue; bg = st.reverse().reduce((a, b) => mix(b, a)); const fg = mix(rgb(s.color), bg), a = lum(fg), b = lum(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 600);
    if (k < (big ? 3 : 4.5)) out[hex(fg) + ' 在 ' + hex(bg)] = { k: k.toFixed(2), t: t.slice(0, 14) };
  }
  return out;
};
(async () => {
  const b = await chromium.launch(), all = {}; let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { const x = await b.newPage({ viewport: { width: 1366, height: 900 } }); while (i < pages.length) { const f = pages[i++]; await x.setViewportSize(f.startsWith('app') ? { width: 390, height: 844 } : { width: 1366, height: 900 }); await x.goto('file://' + root + '/' + f + '?clean=1&' + q); await x.waitForTimeout(120); for (const [k, v] of Object.entries(await x.evaluate(scan))) (all[k] = all[k] || { ...v, f: [] }).f.push(f); } }));
  await b.close(); const L = Object.entries(all).sort((a, b) => a[1].k - b[1].k);
  L.forEach(([k, v]) => console.log(v.k, k, '「' + v.t + '」', v.f.length + ' 页：' + v.f.slice(0, 4).join(' '))); console.log((q || '浅色') + '：' + pages.length + ' 页，' + (L.length ? L.length + ' 种配色对比度不够' : '对比度全部达标')); process.exit(L.length ? 1 : 0);
})();
