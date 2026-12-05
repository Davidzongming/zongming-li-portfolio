import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { profile, experience, skills } from '../content.js';

const adminId = '11111111-1111-4111-8111-111111111111';
const strangerId = '22222222-2222-4222-8222-222222222222';
const content = structuredClone({profile,experience,skills});
delete content.profile.reviewNotes;

async function fixture(t) {
  const db = new PGlite();
  t.after(()=>db.close());
  // Minimal Supabase auth roles, only in this ephemeral test database.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,banned_until timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid; $$;
    create function public.rls_auto_enable() returns event_trigger language plpgsql security definer set search_path=pg_catalog as $$ begin return; end; $$;
    insert into auth.users values('${adminId}','lzm041201@gmail.com',now(),null),('${strangerId}','someone@example.com',now(),null);
  `);
  const migrationDir = new URL('../supabase/migrations/',import.meta.url);
  for (const name of (await readdir(migrationDir)).filter(name=>name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(name,migrationDir),'utf8'));
  }
  await db.query('insert into portfolio_private.admin(user_id,email) values($1,$2)',[adminId,'lzm041201@gmail.com']);
  await db.query('insert into portfolio_private.content(data) values($1::jsonb)',[JSON.stringify(content)]);
  const as = async (role,uid,query,args=[]) => {
    await db.exec(`reset role; set role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[uid || '']);
    try { return await db.query(query,args); }
    finally { await db.exec('reset role'); }
  };
  return {db,as};
}

test('real PostgreSQL migration: public content readable; private tables and all writes denied to visitors',async t=>{
  const {as} = await fixture(t);
  for (const role of ['anon','authenticated']) {
    const privilege = await as(role,null,"select has_function_privilege(current_user,'public.rls_auto_enable()','execute') as allowed");
    assert.equal(privilege.rows[0].allowed,false);
  }
  const read = await as('anon',null,'select public.portfolio_read() as result');
  assert.deepEqual(read.rows[0].result.content,content);
  for (const role of ['anon','authenticated']) {
    for (const table of ['admin','content','history']) await assert.rejects(as(role,strangerId,`select * from portfolio_private.${table}`),e=>e.code === '42501');
    await assert.rejects(as(role,strangerId,'select public.portfolio_save($1::jsonb,$2)',[JSON.stringify(content),'1']),e=>e.code === '42501');
    await assert.rejects(as(role,strangerId,'select public.portfolio_history()'),e=>e.code === '42501');
    await assert.rejects(as(role,strangerId,'select public.portfolio_restore($1,$2)',['1','1']),e=>e.code === '42501');
  }
});

test('real PostgreSQL save: backup, stale revision rejection, restore, and numeric history order',async t=>{
  const {as} = await fixture(t);
  const draft = structuredClone(content); draft.experience[0].dates = 'Test date';
  const save = await as('authenticated',adminId,'select public.portfolio_save($1::jsonb,$2) as result',[JSON.stringify(draft),'1']);
  assert.equal(save.rows[0].result.revision,'2');
  await assert.rejects(as('authenticated',adminId,'select public.portfolio_save($1::jsonb,$2)',[JSON.stringify(content),'1']),e=>e.code === 'PT409');
  const restored = await as('authenticated',adminId,'select public.portfolio_restore($1,$2) as result',['1','2']);
  assert.equal(restored.rows[0].result.revision,'3');
  assert.deepEqual(restored.rows[0].result.content,content);
  for (let rev=3;rev<12;rev++) await as('authenticated',adminId,'select public.portfolio_save($1::jsonb,$2)',[JSON.stringify(content),String(rev)]);
  const history = (await as('authenticated',adminId,'select public.portfolio_history() as result')).rows[0].result;
  assert.equal(history[0].revision,'11');
  assert.equal(history[1].revision,'10');
});

test('real PostgreSQL RPC independently rejects corrupt content, changed resume paths and a banned admin',async t=>{
  const {db,as} = await fixture(t);
  for (const change of [d=>{d.profile.resumePath='/wrong.pdf';},d=>{d.skills='bad';},d=>{delete d.profile.education;},d=>{d.profile.github='javascript:alert(1)';},d=>{d.experience[1].id=d.experience[0].id;}]) {
    const draft=structuredClone(content); change(draft);
    await assert.rejects(as('authenticated',adminId,'select public.portfolio_save($1::jsonb,$2)',[JSON.stringify(draft),'1']),e=>e.code === '22023');
  }
  await db.query("update auth.users set banned_until=now()+interval '1 day' where id=$1",[adminId]);
  await assert.rejects(as('authenticated',adminId,'select public.portfolio_save($1::jsonb,$2)',[JSON.stringify(content),'1']),e=>e.code === '42501');
  assert.equal((await db.query('select revision from portfolio_private.content')).rows[0].revision,1);
});
