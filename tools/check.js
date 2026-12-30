// 静态检查：node tools/check.js
// 检查每个链接、图片、样式、脚本指向的文件都在仓库里，并且没有引用外部网址。
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), bad = [];
let files = 0, refs = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === '.git' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(root)) {
  const ext = path.extname(f);
  if (!['.html', '.css', '.js', '.md'].includes(ext) || f.startsWith(__dirname)) continue;
  files++;
  const s = fs.readFileSync(f, 'utf8'), found = [];
  if (ext === '.html') for (const m of s.matchAll(/\s(?:src|href|data-src)="([^"{]+)"/g)) found.push(m[1]);
  if (ext === '.css') for (const m of s.matchAll(/(?:url\(|@import )["']?([^"')]+)/g)) found.push(m[1]);
  if (ext === '.md') for (const m of s.matchAll(/\]\(([^)]+)\)/g)) found.push(m[1]);
  if (ext === '.js') for (const m of s.matchAll(/["'`]((?:\.\.\/|[A-Z]\w*\.html)[^"'`]*)["'`]/g)) found.push(m[1]);
  for (const r of found) {
    if (r.startsWith('#') || r.endsWith('/')) continue;
    refs++;
    if (/^(https?:)?\/\//.test(r)) { bad.push([f, '外部网址', r]); continue; }
    // shared 里的脚本由各端页面引用，链接按页面所在目录算，任意一端有就行
    const dirs = path.basename(path.dirname(f)) === 'shared' && ext === '.js' ? ['app', 'web', 'admin'].map(d => path.join(root, d)) : [path.dirname(f)];
    if (!dirs.some(d => fs.existsSync(path.resolve(d, decodeURIComponent(r.split(/[?#]/)[0]))))) bad.push([f, '文件不存在', r]);
  }
}
// 后台菜单里的每一页都要存在
for (const m of fs.readFileSync(path.join(root, 'shared/kit.js'), 'utf8').matchAll(/\['(Adm\w+)', '/g)) { refs++; if (!fs.existsSync(path.join(root, 'admin', m[1] + '.html'))) bad.push([path.join(root, 'shared/kit.js'), '菜单里的页面不存在', m[1]]); }
bad.forEach(([f, why, r]) => console.log(path.relative(root, f), why, r));
console.log(`检查了 ${files} 个文件、${refs} 处引用，${bad.length ? bad.length + ' 处有问题' : '全部正常'}`);
process.exit(bad.length ? 1 : 0);
