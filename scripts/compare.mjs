// Local review utility only. This page is not included in the static build.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const oldServer = fileURLToPath(new URL('../../portfolio-v6/scripts/server.mjs', import.meta.url));
const newServer = fileURLToPath(new URL('./server.mjs', import.meta.url));
await access(oldServer);
const children = [
  spawn(process.execPath, [oldServer], {env: {...process.env, PORT: '4184'}, stdio: 'inherit'}),
  spawn(process.execPath, [newServer], {env: {...process.env, PORT: '4183'}, stdio: 'inherit'}),
];
let closing = false;
const stop = (code = 0) => {
  if (closing) return;
  closing = true;
  for (const child of children) child.kill('SIGTERM');
  process.exit(code);
};
for (const child of children) {
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', code => { if (!closing) stop(code || 1); });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zongming Li · V6 / V7 对比</title><style>
*{box-sizing:border-box}body{margin:0;background:#eee;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#222}header{background:white;border-bottom:1px solid #bbb;padding:14px 22px;display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px}h1{font-size:18px;margin:0}label{font-size:14px}select{font:inherit;padding:5px 8px;margin-left:6px}a{color:#245d85}main{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px;height:calc(100dvh - 85px);min-height:550px}section{min-width:0;display:flex;flex-direction:column;background:white;border:1px solid #bbb}h2{font-size:15px;padding:9px 14px;margin:0;border-bottom:1px solid #ccc;font-weight:600}iframe{border:0;width:100%;flex:1;min-height:450px}main[data-view=new],main[data-view=old]{grid-template-columns:1fr}main[data-view=new] .old,main[data-view=old] .new{display:none}@media(max-width:600px){header{padding:12px;gap:9px 16px}header h1{width:100%}main{height:calc(100dvh - 155px);padding:8px}select{font-size:14px}}
</style></head><body><header><h1>Zongming Li · 设计版本对比</h1><label>页面<select id="route"><option value="/">Home</option><option value="/work">Experience</option><option value="/about">Education / About</option></select></label><label>显示<select id="view"><option value="both">并排对比</option><option value="new">仅新版 V7</option><option value="old">仅旧版 V6</option></select></label><a id="open-new" href="http://127.0.0.1:4183/" target="_blank" rel="noopener noreferrer">打开新版 ↗</a><a id="open-old" href="http://127.0.0.1:4184/" target="_blank" rel="noopener noreferrer">打开旧版 ↗</a></header><main data-view="both"><section class="old"><h2>V6 · 已保留的上一版</h2><iframe id="old" title="V6 preserved portfolio" src="http://127.0.0.1:4184/"></iframe></section><section class="new"><h2>V7 · 单页新版</h2><iframe id="new" title="V7 single-page portfolio" src="http://127.0.0.1:4183/"></iframe></section></main><script>
const route=document.getElementById('route');const view=document.getElementById('view');const main=document.querySelector('main');
route.addEventListener('change',()=>{for(const [id,port] of [['old',4184],['new',4183]]){const selected=route.value;const target=id==='new'?({'/':'/#home','/work':'/#experience','/about':'/#education'}[selected]):selected;const url='http://127.0.0.1:'+port+target;document.getElementById(id).src=url;document.getElementById('open-'+id).href=url;}});
view.addEventListener('change',()=>{main.dataset.view=view.value;});if(innerWidth<900){view.value='new';main.dataset.view='new';}
</script></body></html>`;

const server = http.createServer((req,res) => {
  if (req.url !== '/') { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
  res.end(html);
});
server.on('error', error => { console.error(error.message); stop(1); });
server.listen(4185,'127.0.0.1',() => console.log('Compare V6 / V7: http://127.0.0.1:4185'));
