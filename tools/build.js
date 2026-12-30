// 由 tools/pages.txt 生成总览 index.html 的页面区、docs/navigation.md 的逐页部分和 docs/navigation.json
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8'), wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const NAME = { app: 'App', web: '网页版', admin: '管理后台' }, TAG = { b: '按品牌启用', p: '仅设计提案', x: '暂缓' }, P = []; let d, g;
for (const l of rd('tools/pages.txt').split('\n').filter(l => l && l[0] !== '#' || l.startsWith('## '))) {
  if (l[0] === '[') d = l.slice(1, -1); else if (l.startsWith('## ')) g = l.slice(3);
  else { const [k, t] = l.split('='), [title, tag] = t.split('@'); P.push({ k, d, g, title, tag, file: d + '/' + k + '.html' }); }
}
const by = Object.fromEntries(P.map(p => [p.k, p])), all = ['app', 'web', 'admin'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5))), miss = all.filter(k => !by[k] && !['Spec', 'Logo'].includes(k)), gone = P.filter(p => !all.includes(p.k));
if (miss.length || gone.length) { console.log('清单和文件对不上', miss, gone.map(p => p.k)); process.exit(1); }
/* 每页能去哪里：看它自己的 html、js 和引用的公共脚本 */
const links = p => {
  const html = rd(p.file), js = [...html.matchAll(/src="([^"]+\.js)"/g)].map(m => path.join(p.d, m[1])).filter(f => !/shared\/(page|icons)/.test(f)), src = [html.replace(/<nav[^]*?<\/nav>/g, '')].concat(js.filter(f => !f.endsWith('kit.js')).map(rd)).join('\n');
  return [...new Set([...src.matchAll(/['"`]([A-Z]\w+)\.html/g)].map(m => m[1]))].filter(k => by[k] && by[k].d === p.d && k !== p.k);
};
P.forEach(p => { p.links = links(p); });
wr('docs/navigation.json', JSON.stringify(Object.fromEntries(P.map(p => [p.k, { title: p.title, file: p.file, group: p.g, status: TAG[p.tag] || '现有能力', links: p.links }])), null, 1) + '\n');
const groups = d => [...new Set(P.filter(p => p.d === d).map(p => p.g))];
const nav = rd('docs/navigation.md'), cut = nav.indexOf('## 每一页能去哪里');
wr('docs/navigation.md', nav.slice(0, cut) + '## 每一页能去哪里\n\n这一部分由 `node tools/build.js` 生成。底栏和左侧菜单能到的页面不重复写。\n' + ['app', 'web', 'admin'].map(d => '\n### ' + NAME[d] + '\n\n| 页面 | 状态 | 能去的页面 |\n|---|---|---|\n' + P.filter(p => p.d === d).map(p => `| [${p.title}](../${p.file}) | ${TAG[p.tag] || '现有能力'} | ${p.links.map(k => `[${by[k].title}](../${by[k].file})`).join('、') || '底栏或菜单'} |`).join('\n') + '\n').join(''));
const card = p => `<a class="c ${p.d}" href="${p.file}" target="_blank"${p.tag ? ` data-s="${p.tag}"` : ''}><span class="f"><iframe data-src="${p.file}" tabindex="-1" aria-hidden="true" title=""></iframe></span><b>${p.title}</b>${p.tag ? `<em>${TAG[p.tag]}</em>` : ''}<small>${p.file}</small></a>`;
const main = ['app', 'web', 'admin'].map(d => `<h2 id="${d}">${NAME[d]} <span>${P.filter(p => p.d === d).length}</span></h2>\n` + groups(d).map(g => `<h3>${g}</h3><div class="g">${P.filter(p => p.d === d && p.g === g).map(card).join('')}</div>`).join('\n')).join('\n');
const s = rd('index.html'), a = s.indexOf('<!-- 页面开始 -->'), b = s.indexOf('<!-- 页面结束 -->');
wr('index.html', s.slice(0, a) + '<!-- 页面开始 -->\n' + main + '\n' + s.slice(b));
console.log(['app', 'web', 'admin'].map(d => NAME[d] + ' ' + P.filter(p => p.d === d).length).join('，') + ' 页');
