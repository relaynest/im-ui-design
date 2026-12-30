// 本地预览：node tools/serve.js [端口]，然后打开 http://127.0.0.1:8080
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), port = Number(process.argv[2]) || 8080;
const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.md': 'text/plain', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  let file;
  try { file = path.join(root, decodeURIComponent(req.url.split('?')[0])); } catch { res.writeHead(400).end(); return; }
  if (file.endsWith(path.sep)) file += 'index.html';
  if ((file !== root && !file.startsWith(root + path.sep)) || file.includes(path.sep + '.git')) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('没有这个文件'); return; }
    const t = type[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': /svg|woff/.test(t) ? t : t + '; charset=utf-8', 'cache-control': 'no-store' }).end(data);
  });
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
