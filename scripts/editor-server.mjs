import http from 'node:http';
import path from 'node:path';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { EditorError, readContent, saveContent } from './editor-store.mjs';

const defaultRoot = fileURLToPath(new URL('../',import.meta.url));
const redirects = {'/work':'/#experience','/about':'/#education','/work/belong-careers':'/#experience'};
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.pdf':'application/pdf','.png':'image/png'};
const exposed = new Set(['/app.js','/content.js','/projects.js','/styles.css','/resume.pdf','/editor.js','/editor.css']);

export function createEditorServer({root = defaultRoot} = {}) {
  const token = randomBytes(32).toString('hex');
  let saving = false;
  const server = http.createServer(async (req,res) => {
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy',"frame-ancestors 'none'");
    const json = (status,data) => {
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(JSON.stringify(data));
    };
    try {
      // Bind to loopback, and reject rebinding/cross-origin access to the writer.
      const port = server.address()?.port;
      if (![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host)) throw new EditorError(403,'这个编辑入口仅供本机使用。');
      const origin = `http://${req.headers.host}`;
      const pathname = decodeURIComponent(new URL(req.url,origin).pathname).replace(/\/$/,'') || '/';
      if (pathname.startsWith('/api/editor/')) {
        if ((req.headers.origin && req.headers.origin !== origin) || req.headers['sec-fetch-site'] === 'cross-site') throw new EditorError(403,'不允许从其他网站访问编辑接口。');
        if (pathname === '/api/editor/session' && req.method === 'GET') {
          const {content,revision} = await readContent(root);
          json(200,{content,revision,token}); return;
        }
        if (pathname !== '/api/editor/content' || req.method !== 'POST') { json(405,{error:'不支持这个编辑操作。'}); return; }
        const supplied = req.headers['x-portfolio-editor'];
        if (req.headers.origin !== origin || typeof supplied !== 'string' || !/^[a-f0-9]{64}$/.test(supplied) || !timingSafeEqual(Buffer.from(supplied),Buffer.from(token))) throw new EditorError(403,'编辑会话无效，请刷新本地编辑页面。');
        if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new EditorError(415,'请使用 JSON 格式保存。');
        if (saving) throw new EditorError(409,'正在保存另一条修改，请稍后重试。');
        saving = true;
        try {
          const chunks = []; let length = 0;
          for await (const chunk of req) {
            length += chunk.length;
            if (length > 262144) throw new EditorError(413,'本次修改内容过大。');
            chunks.push(chunk);
          }
          let input;
          try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
          catch { throw new EditorError(400,'保存内容不是有效的 JSON。'); }
          const result = await saveContent(root,input.content,input.revision);
          json(200,result);
        } finally { saving = false; }
        return;
      }
      if (!['GET','HEAD'].includes(req.method)) { json(405,{error:'不支持这个操作。'}); return; }
      if (redirects[pathname]) { res.writeHead(302,{Location:redirects[pathname]});res.end();return; }
      let filename;
      if (pathname === '/') filename = path.join(root,'index.html');
      else if (exposed.has(pathname) || pathname.startsWith('/assets/')) filename = path.resolve(root,'.'+pathname);
      const relative = filename && path.relative(root,filename);
      const fileStat = filename ? await stat(filename).catch(() => null) : null;
      if (!filename || relative.startsWith('..') || path.isAbsolute(relative) || !fileStat?.isFile()) throw new EditorError(404,'Not found');
      let body = await readFile(filename);
      if (pathname === '/') body = Buffer.from(body.toString('utf8').replace('</head>','<link rel="stylesheet" href="/editor.css"></head>').replace('</body>','<script type="module" src="/editor.js"></script></body>'));
      res.writeHead(200,{'Content-Type':`${mime[path.extname(filename)] || 'application/octet-stream'}; charset=utf-8`,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (!res.headersSent) json(error.status || 500,{error:error instanceof EditorError ? error.message : '本地编辑服务暂时无法完成操作。'});
      else res.end();
    }
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.EDITOR_PORT || 4186);
  const server = createEditorServer();
  server.on('error',error => { console.error(error.message);process.exitCode = 1; });
  server.listen(port,'127.0.0.1',() => console.log(`Local editor: http://127.0.0.1:${port}/`));
}
