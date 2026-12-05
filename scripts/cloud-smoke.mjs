// Live connection checks. Uses the publishable key only; never asks for an admin password.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { cloudConfig } from '../lib/cloud-api.js';
try { process.loadEnvFile(fileURLToPath(new URL('../.env.local',import.meta.url))); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const config = cloudConfig();
const client = createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false}});
const settingsResponse = await fetch(`${config.url}/auth/v1/settings`,{headers:{apikey:config.key},signal:AbortSignal.timeout(10000)});
assert.ok(settingsResponse.ok,'Auth settings must be readable');
const settings = await settingsResponse.json();
assert.equal(settings.disable_signup,true,'Public registration must be disabled; no signup request was attempted');
assert.equal(settings.external?.anonymous_users,false,'Anonymous sign-ins must be disabled');
console.log('Live Auth settings: public signup and anonymous login disabled.');
const published = await client.rpc('portfolio_read');
assert.ifError(published.error);
assert.equal(published.data.content.profile.name,'Zongming Li');
assert.equal(published.data.content.experience.length,4);
assert.ok(!published.data.content.profile.reviewNotes);
console.log(`Live public read: four experiences, revision ${published.data.revision}.`);
const history = await client.rpc('portfolio_history');
assert.ok(history.error,'Anonymous history access must fail');
const privateRead = await client.schema('portfolio_private').from('admin').select('user_id');
assert.ok(privateRead.error,'Private administrator data must not be exposed');
const write = await client.rpc('portfolio_save',{new_content:published.data.content,expected_revision:published.data.revision});
assert.ok(write.error,'Anonymous save must fail');
console.log('Live authorization: anonymous history, private-table read and save rejected.');
// Safety gate above verifies signup is disabled before this negative test.
// A Gmail alias belongs to the administrator if a concurrent settings change occurs.
const signup = await client.auth.signUp({email:'lzm041201+portfolio-signup-check@gmail.com',password:`Rejected-test-${randomUUID()}`});
assert.equal(signup.error?.code,'signup_disabled','The real signup endpoint must reject new registrations');
console.log('Live signup endpoint: signup_disabled; no account created.');
