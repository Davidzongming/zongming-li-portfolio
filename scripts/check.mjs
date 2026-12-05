import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const files = ['app.js','content.js','projects.js','editor.js','admin.js','assets/resume-reader.js'];
for (const dir of ['scripts','lib','api']) {
  for (const file of await readdir(path.join(root,dir))) if (/\.(js|mjs)$/.test(file)) files.push(`${dir}/${file}`);
}
for (const file of files) {
  const result = spawnSync(process.execPath,['--check',file],{cwd:root,stdio:'inherit'});
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log(`Syntax checked ${files.length} JavaScript files.`);
