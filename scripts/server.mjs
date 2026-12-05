import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4173);
const redirects = {'/work':'/#experience', '/about':'/#education', '/work/belong-careers':'/#experience'};
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.png': 'image/png' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/$/, '') || '/';
    if (redirects[pathname]) { res.writeHead(302, {Location: redirects[pathname]}); res.end(); return; }
    let filename;
    if (pathname === '/') filename = path.join(root, 'index.html');
    else if (['/app.js', '/content.js', '/projects.js', '/styles.css', '/resume.pdf'].includes(pathname) || pathname.startsWith('/assets/')) filename = path.resolve(root, '.' + pathname);
    if (!filename || !filename.startsWith(root) || !(await stat(filename)).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': `${mime[path.extname(filename)] || 'application/octet-stream'}; charset=utf-8`, 'Cache-Control': 'no-cache' });
    res.end(await readFile(filename));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
