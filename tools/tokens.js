// 核对 tokens.json 和 tokens.css 是否一致，并检查页面用到的变量是否都有定义
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const css = rd('tokens/tokens.css'), J = JSON.parse(rd('tokens/tokens.json')), bad = [];
const block = s => { const i = css.indexOf(s); return i < 0 ? {} : Object.fromEntries([...css.slice(i, css.indexOf('}', i)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()])); };
const light = block(':root {'), dark = block('[data-theme="dark"] {'), same = (a, b) => String(a).replace(/\s/g, '').toLowerCase() === String(b).replace(/\s/g, '').toLowerCase();
for (const g of J.color) for (const t of g.tokens) { if (!same(t.light, light[t.name])) bad.push(`浅色 --${t.name}：json ${t.light}，css ${light[t.name]}`); if (t.dark && !same(t.dark, dark[t.name])) bad.push(`深色 --${t.name}：json ${t.dark}，css ${dark[t.name]}`); }
const own = new Set([...css.matchAll(/--([\w-]+):/g)].map(m => m[1])), files = ['app', 'web', 'admin', 'shared', 'components'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => /\.(html|js|css)$/.test(f)).map(f => d + '/' + f));
for (const f of files) { const s = rd(f), mine = new Set([...s.matchAll(/--([\w-]+):/g), ...(f.startsWith('components') ? [[0, 'sec']] : [])].map(m => m[1])); for (const [, v] of s.matchAll(/var\(--([\w-]+)[),]/g)) if (!own.has(v) && !mine.has(v)) bad.push(f + ' 用了没有定义的 --' + v); }
console.log(bad.length ? [...new Set(bad)].join('\n') : '变量一致，页面用到的都有定义'); process.exit(bad.length ? 1 : 0);
