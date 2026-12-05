import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createCloudHandlers, cloudConfig } from '../lib/cloud-api.js';
import { profile, experience, skills } from '../content.js';

const adminId = '11111111-1111-4111-8111-111111111111';
const strangerId = '22222222-2222-4222-8222-222222222222';
const email = 'lzm041201@gmail.com';
const confirmed = '2026-10-30T00:00:00Z';
const admin = {id:adminId,email,email_confirmed_at:confirmed};
const stranger = {id:strangerId,email,email_confirmed_at:confirmed};
const original = structuredClone({profile,experience,skills});
delete original.profile.reviewNotes;

async function fixture(t, {secure = false} = {}) {
  let current = {content:structuredClone(original),revision:'1'};
  const history = [];
  const calls = [];
  let unavailable = false;
  const tokens = {owner:admin, stranger, unconfirmed:{...admin,email_confirmed_at:null}};
  const client = (_config,access) => ({
    auth:{
      getUser:async token => ({data:{user:tokens[token]},error:tokens[token] ? null : {status:401}}),
      signInWithPassword:async input => input.password === 'correct-password-123' ? {data:{user:admin,session:{access_token:'owner',refresh_token:'refresh'}},error:null} : {data:{},error:{status:400}},
      refreshSession:async ({refresh_token}) => ({data:refresh_token === 'refresh' ? {session:{access_token:'owner',refresh_token:'rotated'}} : {},error:refresh_token === 'refresh' ? null : {status:401}}),
      resetPasswordForEmail:async () => ({error:null}),
      setSession:async () => ({error:null}),
      signOut:async () => ({error:null}),
      updateUser:async () => ({error:null}),
    },
    rpc:async (name,args) => {
      calls.push(name);
      if (unavailable) return {data:null,error:{code:'503'}};
      if (name === 'portfolio_read') return {data:structuredClone(current),error:null};
      // Simulate the DB's second, independent ownership and CAS checks.
      if (access !== 'owner') return {error:{code:'42501'}};
      if (name === 'portfolio_history') return {data:history.map(v=>({revision:v.revision,savedAt:'2026-10-30T00:00:00Z'})),error:null};
      if (args.expected_revision !== current.revision) return {error:{code:'PT409'}};
      const next = name === 'portfolio_restore' ? history.find(v=>v.revision === args.version_revision)?.content : args.new_content;
      if (!next) return {error:{code:'22023'}};
      history.push(structuredClone(current));
      current = {content:structuredClone(next),revision:String(Number(current.revision)+1)};
      return {data:structuredClone(current),error:null};
    },
  });
  let origin;
  const handlers = createCloudHandlers({getConfig:()=>({url:'https://example.supabase.co',key:'publishable',adminId,adminEmail:email,origin,secure}),makeClient:client});
  const server = http.createServer((req,res)=>req.url.startsWith('/api/site') ? handlers.site(req,res) : handlers.manage(req,res));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const names = secure ? ['__Host-portfolio-access','__Host-portfolio-refresh'] : ['portfolio-access','portfolio-refresh'];
  const cookie = `${names[0]}=owner; ${names[1]}=refresh`;
  const request = (action,body,headers={}) => fetch(`${origin}/api/manage?action=${action}`,{
    method:body === undefined ? 'GET' : 'POST',
    headers:{Cookie:cookie,...(body === undefined ? {} : {Origin:origin,'Content-Type':'application/json'}),...headers},
    ...(body === undefined ? {} : {body:JSON.stringify(body)}),
  });
  return {origin,request,cookie,calls,history,current:()=>current,down:()=>{unavailable=true;}};
}

test('public reads expose published content only and are never cached',async t=>{
  const f = await fixture(t);
  const response = await fetch(f.origin+'/api/site');
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(response.headers.get('x-frame-options'),'DENY');
  const data = await response.json();
  assert.deepEqual(data.content,original);
  assert.ok(!data.content.profile.reviewNotes);
  assert.equal((await fetch(f.origin+'/api/site',{method:'POST'})).status,405);
});

test('missing, forged, unconfirmed and other-account sessions cannot read management data or write',async t=>{
  const f = await fixture(t);
  for (const token of ['', 'forged','stranger','unconfirmed']) {
    const headers = {Cookie:token ? `portfolio-access=${token}` : ''};
    const response = await f.request('session',undefined,headers);
    assert.equal(response.status,token === 'stranger' || token === 'unconfirmed' ? 403 : 401);
    assert.equal((await f.request('save',{content:original,revision:'1'},headers)).status,token === 'stranger' || token === 'unconfirmed' ? 403 : 401);
  }
  assert.equal(f.current().revision,'1');
  assert.deepEqual(f.calls,[]);
});

test('password login issues HttpOnly Secure cookies and does not return tokens to browser JS',async t=>{
  const f = await fixture(t,{secure:true});
  const response = await f.request('login',{email,password:'correct-password-123'});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{ok:true});
  for (const cookie of response.headers.getSetCookie()) {
    assert.match(cookie,/^__Host-portfolio-/); assert.match(cookie,/HttpOnly/); assert.match(cookie,/SameSite=Lax/); assert.match(cookie,/; Secure/);
  }
  assert.equal((await f.request('login',{email,password:'wrong'})).status,401);
  assert.equal((await f.request('login',{email:'other@example.com',password:'correct-password-123'})).status,401);
});

test('expired access sessions rotate refresh cookies after verifying the user',async t=>{
  const f = await fixture(t);
  const response = await f.request('session',undefined,{Cookie:'portfolio-access=expired; portfolio-refresh=refresh'});
  assert.equal(response.status,200);
  assert.match(response.headers.getSetCookie().join(';'),/portfolio-refresh=rotated/);
});

test('cross-origin, missing-origin, incorrect method and malformed bodies cannot save',async t=>{
  const f = await fixture(t);
  const payload = {content:original,revision:'1'};
  assert.equal((await f.request('save',payload,{Origin:'https://evil.example'})).status,403);
  assert.equal((await f.request('save',payload,{'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await f.request('save',payload,{Origin:''})).status,403);
  assert.equal((await f.request('save')).status,405);
  assert.equal((await f.request('save',payload,{'Content-Type':'text/plain'})).status,415);
  assert.equal((await f.request('save',{large:'x'.repeat(270000)})).status,413);
  assert.equal((await f.request('save',null)).status,400);
  assert.equal(f.current().revision,'1');
});

test('cloud save persists, backs up and rejects stale saves; history restore creates another version',async t=>{
  const f = await fixture(t);
  const draft = structuredClone(original); draft.experience[0].dates = 'Test date';
  const saved = await f.request('save',{content:draft,revision:'1'});
  assert.equal(saved.status,200);
  assert.equal((await saved.json()).content.experience[0].dates,'Test date');
  assert.deepEqual(f.history[0].content,original);
  assert.equal((await f.request('save',{content:original,revision:'1'})).status,409);
  const history = await (await f.request('history')).json();
  assert.equal(history.versions.length,1);
  assert.equal((await f.request('restore',{version:'1',revision:'2'})).status,200);
  assert.equal(f.current().revision,'3');
  assert.deepEqual(f.current().content,original);
  assert.equal(f.history[1].content.experience[0].dates,'Test date');
});

test('invalid links, duplicate IDs and resume-path changes are rejected before DB writes',async t=>{
  const f = await fixture(t);
  for (const change of [d=>{d.profile.github='javascript:alert(1)';},d=>{d.experience[1].id=d.experience[0].id;},d=>{d.profile.resumePath='/other.pdf';}]) {
    const draft=structuredClone(original);change(draft);
    assert.equal((await f.request('save',{content:draft,revision:'1'})).status,422);
  }
  assert.equal(f.current().revision,'1');
  assert.ok(!f.calls.includes('portfolio_save'));
});

test('recovery exchange verifies identity; password rules and logout clear sessions',async t=>{
  const f = await fixture(t);
  assert.equal((await f.request('exchange',{access_token:'stranger',refresh_token:'refresh'})).status,403);
  assert.equal((await f.request('exchange',{access_token:'forged',refresh_token:'refresh'})).status,401);
  assert.equal((await f.request('exchange',{access_token:'owner',refresh_token:'refresh'})).status,200);
  assert.equal((await f.request('password',{password:'short'})).status,422);
  const changed = await f.request('password',{password:'new-password-long-123'});
  assert.equal(changed.status,200);
  assert.match(changed.headers.getSetCookie().join(';'),/Max-Age=0/);
  const logout = await f.request('logout',{});
  assert.equal(logout.status,200);
  assert.match(logout.headers.getSetCookie().join(';'),/Max-Age=0/);
});

test('cloud outage does not claim a save succeeded',async t=>{
  const f = await fixture(t); f.down();
  assert.equal((await fetch(f.origin+'/api/site')).status,503);
  assert.equal((await f.request('save',{content:original,revision:'1'})).status,503);
  assert.equal(f.current().revision,'1');
});

test('configuration fails closed without a pinned admin and rejects secret keys / insecure production origin',()=>{
  const config={SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_example',SUPABASE_ADMIN_USER_ID:adminId,SITE_URL:'https://portfolio.example'};
  assert.equal(cloudConfig(config).secure,true);
  assert.throws(()=>cloudConfig({...config,SUPABASE_ADMIN_USER_ID:''}));
  assert.throws(()=>cloudConfig({...config,SUPABASE_PUBLISHABLE_KEY:'sb_secret_no'}));
  assert.throws(()=>cloudConfig({...config,SITE_URL:'http://portfolio.example'}));
  assert.throws(()=>cloudConfig({...config,SITE_URL:'https://portfolio.example/extra'}));
});
