import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createEditorServer } from './editor-server.mjs';
import { readContent } from './editor-store.mjs';
import { profile, experience, skills } from '../content.js';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(),'portfolio-editor-'));
  await writeFile(path.join(root,'package.json'),'{"type":"module"}');
  await writeFile(path.join(root,'index.html'),'<html><head></head><body></body></html>');
  await writeFile(path.join(root,'content.js'),Object.entries({profile,experience,skills}).map(([key,value])=>`export const ${key}=${JSON.stringify(value)};`).join('\n'));
  const server = createEditorServer({root});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=> { await new Promise(resolve=>server.close(resolve)); await rm(root,{recursive:true,force:true}); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const session = await (await fetch(origin+'/api/editor/session')).json();
  const save = (content,revision=session.revision,extraHeaders={}) => fetch(origin+'/api/editor/content',{
    method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Portfolio-Editor':session.token,...extraHeaders},body:JSON.stringify({content,revision}),
  });
  return {root,origin,session,save};
}

test('UI save persists source data and retains a byte-identical backup',async t=>{
  const {root,origin,session,save}=await fixture(t);
  const original=await readFile(path.join(root,'content.js'),'utf8');
  const draft=structuredClone(session.content);
  draft.experience[0].dates='Mar 2026 – Present';
  draft.experience[0].bullets.splice(1,1);
  const response=await save(draft); assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.content.experience[0].dates,draft.experience[0].dates);
  assert.equal((await readContent(root)).content.experience[0].bullets.length,draft.experience[0].bullets.length);
  const backups=await readdir(path.join(root,'.editor-backups')); assert.equal(backups.length,1);
  assert.equal(await readFile(path.join(root,'.editor-backups',backups[0]),'utf8'),original);
  const reloaded=await (await fetch(origin+'/api/editor/session')).json();
  assert.equal(reloaded.revision,result.revision);
  assert.equal(reloaded.content.experience[0].dates,draft.experience[0].dates);
});

test('stale saves and invalid content cannot overwrite the source',async t=>{
  const {root,session,save}=await fixture(t);
  const valid=structuredClone(session.content);valid.profile.location='Atlanta, Georgia';
  assert.equal((await save(valid)).status,200);
  const saved=await readFile(path.join(root,'content.js'),'utf8');
  assert.equal((await save(session.content)).status,409);
  const latest=await readContent(root);
  const bad=structuredClone(latest.content);bad.profile.github='javascript:alert(1)';
  assert.equal((await save(bad,latest.revision)).status,422);
  const duplicate=structuredClone(latest.content);duplicate.experience[1].id=duplicate.experience[0].id;
  assert.equal((await save(duplicate,latest.revision)).status,422);
  assert.equal(await readFile(path.join(root,'content.js'),'utf8'),saved);
});

test('local writer rejects cross-origin, invalid tokens, rebinding, and private files',async t=>{
  const {origin,session,save}=await fixture(t);
  assert.equal((await save(session.content,session.revision,{Origin:'https://example.org'})).status,403);
  assert.equal((await save(session.content,session.revision,{'X-Portfolio-Editor':'bad'})).status,403);
  assert.equal((await save(session.content,session.revision,{'X-Portfolio-Editor':'g'.repeat(64)})).status,403);
  const reboundStatus = await new Promise((resolve,reject) => {
    http.get(origin+'/api/editor/session',{headers:{Host:'example.org'}},response => { response.resume(); resolve(response.statusCode); }).on('error',reject);
  });
  assert.equal(reboundStatus,403);
  assert.equal((await fetch(origin+'/api/editor/session',{headers:{Origin:'https://example.org'}})).status,403);
  for(const route of ['/README.md','/.editor-backups/example.js','/assets/missing.png']) assert.equal((await fetch(origin+route)).status,404);
  const html=await (await fetch(origin+'/')).text();assert.ok(html.includes('/editor.js'));assert.ok(html.includes('/editor.css'));
});
