import { readFile, writeFile, mkdir, rename, unlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

import { EditorError, validateContent } from '../lib/content-validation.js';
export { EditorError, validateContent } from '../lib/content-validation.js';
const revisionOf = text => createHash('sha256').update(text).digest('hex');

export async function readContent(root) {
  const filename = path.join(root,'content.js');
  const source = await readFile(filename,'utf8');
  const revision = revisionOf(source);
  const data = await import(`${pathToFileURL(filename).href}?revision=${revision}`);
  return {content:structuredClone({profile:data.profile,experience:data.experience,skills:data.skills}),revision,source};
}

export async function saveContent(root, input, expectedRevision) {
  const previous = await readContent(root);
  if (expectedRevision !== previous.revision) throw new EditorError(409,'内容已被另一个窗口更新。请先保留你的修改，再刷新页面重新编辑。');
  const content = validateContent(input,previous.content);
  const source = '// Saved from the local portfolio editor. Public content lives in this file.\n'
    + Object.entries(content).map(([key,value]) => `export const ${key} = ${JSON.stringify(value,null,2)};\n`).join('\n');
  const backupDir = path.join(root,'.editor-backups');
  await mkdir(backupDir,{recursive:true,mode:0o700});
  const backup = `${new Date().toISOString().replace(/[:.]/g,'-')}-${randomUUID().slice(0,8)}.js`;
  await writeFile(path.join(backupDir,backup),previous.source,{encoding:'utf8',mode:0o600,flag:'wx'});
  const temporary = path.join(root,`.content-${randomUUID()}.tmp`);
  try {
    await writeFile(temporary,source,{encoding:'utf8',mode:0o644,flag:'wx'});
    await rename(temporary,path.join(root,'content.js'));
  } finally { await unlink(temporary).catch(() => {}); }
  return {content,revision:revisionOf(source)};
}
