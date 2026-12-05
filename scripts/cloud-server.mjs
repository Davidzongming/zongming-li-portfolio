import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Environment configuration stays in ignored local state, never in a browser script.
try { process.loadEnvFile(fileURLToPath(new URL('../.env.local', import.meta.url))); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const { createCloudHandlers, securityHeaders } = await import('../lib/cloud-api.js');
const { site, manage } = createCloudHandlers();
const root = fileURLToPath(new URL('../', import.meta.url));
const exposed = new Set(['/app.js','/content.js','/projects.js','/styles.css','/resume.pdf','/admin.js','/admin.css','/editor.js','/editor.css']);
const redirects = {'/work':'/#experience','/about':'/#education','/work/belong-careers':'/#experience'};
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.pdf':'application/pdf','.png':'image/png'};
const port = Number(process.env.CLOUD_PORT || 4187);
const server = http.createServer(async (req,res) => {
  securityHeaders(res);
  try {
    if (![ `127.0.0.1:${port}`, `localhost:${port}` ].includes(req.headers.host)) { res.writeHead(403); res.end('Local preview only'); return; }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/$/,'') || '/';
    if (pathname === '/api/site') { await site(req,res); return; }
    if (pathname === '/api/manage') { await manage(req,res); return; }
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
    if (redirects[pathname]) { res.writeHead(302,{Location:redirects[pathname]}); res.end(); return; }
    let filename;
    if (pathname === '/') filename = path.join(root,'index.html');
    else if (pathname === '/admin') filename = path.join(root,'admin.html');
    else if (exposed.has(pathname) || pathname.startsWith('/assets/')) filename = path.resolve(root,'.'+pathname);
    const relative = filename && path.relative(root,filename);
    const info = filename && await stat(filename).catch(() => null);
    if (!filename || relative.startsWith('..') || path.isAbsolute(relative) || !info?.isFile()) { res.writeHead(404); res.end('Not found'); return; }
    let body = await readFile(filename);
    if (pathname === '/') body = Buffer.from(body.toString('utf8').replace('</head>','<meta name="portfolio-mode" content="cloud"></head>'));
    res.writeHead(200,{'Content-Type':`${mime[path.extname(filename)] || 'application/octet-stream'}; charset=utf-8`});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { if (!res.headersSent) res.writeHead(500); res.end('Preview unavailable'); }
});
server.listen(port,'127.0.0.1',() => console.log(`Cloud-mode local preview: http://127.0.0.1:${port}/admin (nothing published)`));
