import { createClient } from '@supabase/supabase-js';
import { EditorError, validateContent } from './content-validation.js';

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const authOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

export function cloudConfig(env = process.env) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  const adminId = env.SUPABASE_ADMIN_USER_ID;
  const adminEmail = env.SUPABASE_ADMIN_EMAIL || 'lzm041201@gmail.com';
  const siteUrl = env.SITE_URL;
  if (!url || !key || !UUID.test(adminId || '') || !siteUrl) throw new EditorError(503, '在线编辑尚未配置完成。');
  let parsed;
  try { parsed = new URL(siteUrl); } catch { throw new EditorError(503, '网站地址配置无效。'); }
  const local = ['127.0.0.1', 'localhost'].includes(parsed.hostname);
  if (parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/' || (!local && parsed.protocol !== 'https:')) throw new EditorError(503, '网站地址配置无效。');
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) throw new EditorError(503, '数据库地址配置无效。');
  // This application deliberately never needs a service-role/secret key at runtime.
  if (key.startsWith('sb_secret_')) throw new EditorError(503, '请配置 publishable key，不要使用 secret key。');
  if (key.split('.').length === 3) {
    try { if (JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role !== 'anon') throw new Error(); }
    catch { throw new EditorError(503, '请使用 publishable key 或 anon key。'); }
  }
  return { url, key, adminId, adminEmail, origin: parsed.origin, secure: !local };
}

function clientFor(config, access) {
  return createClient(config.url, config.key, { ...authOptions, global: {
    ...(access ? {headers:{Authorization:`Bearer ${access}`}} : {}),
    fetch: (url, options = {}) => fetch(url, {...options,signal:options.signal ? AbortSignal.any([options.signal,AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000)}),
  } });
}

const cookieNames = config => config.secure ? ['__Host-portfolio-access', '__Host-portfolio-refresh'] : ['portfolio-access', 'portfolio-refresh'];
function cookies(req) {
  const result = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) {
      try { result[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1)); }
      catch { /* Ignore malformed unrelated cookies. */ }
    }
  }
  return result;
}
function setSession(res, config, session) {
  const names = cookieNames(config);
  const age = session ? 60 * 60 * 24 * 30 : 0;
  const values = session ? [session.access_token, session.refresh_token] : ['', ''];
  res.setHeader('Set-Cookie', names.map((name, i) => `${name}=${encodeURIComponent(values[i])}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${config.secure ? '; Secure' : ''}`));
}

export function securityHeaders(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
}
function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}
async function bodyOf(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new EditorError(415, '请使用 JSON 格式。');
  if (Number(req.headers['content-length']) > 262144) throw new EditorError(413, '本次内容过大。');
  // Vercel may parse the body before invoking a Node handler.
  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > 262144) throw new EditorError(413, '本次内容过大。');
    try { return JSON.parse(raw); } catch { throw new EditorError(400, '请求内容不是有效的 JSON。'); }
  }
  const parts = []; let length = 0;
  for await (const part of req) {
    length += part.length;
    if (length > 262144) throw new EditorError(413, '本次内容过大。');
    parts.push(part);
  }
  try { return JSON.parse(Buffer.concat(parts).toString('utf8')); }
  catch { throw new EditorError(400, '请求内容不是有效的 JSON。'); }
}

function administrator(user, config) {
  if (!user || user.id !== config.adminId || user.email?.toLowerCase() !== config.adminEmail.toLowerCase() || !user.email_confirmed_at) throw new EditorError(403, '这个账号没有网站管理权限。');
}
function dbError(error) {
  if (!error) return;
  if (error.code === 'PT409' || error.code === '40001') throw new EditorError(409, '内容已被另一个窗口更新。请先导出草稿，再刷新页面。');
  if (error.code === '42501') throw new EditorError(403, '这个账号没有网站管理权限。');
  if (error.code === '22023' || error.code === '23514') throw new EditorError(422, '保存内容未通过数据库校验。');
  throw new EditorError(503, '云端内容暂时不可用，请稍后重试。');
}
async function rpc(client, name, args) {
  const { data, error } = await client.rpc(name, args);
  dbError(error);
  if (!data) throw new EditorError(503, '云端内容尚未初始化。');
  return data;
}

export function createCloudHandlers({ getConfig = cloudConfig, makeClient = clientFor } = {}) {
  async function authenticated(req, res, config) {
    const jar = cookies(req);
    const [accessName, refreshName] = cookieNames(config);
    let access = jar[accessName];
    let refresh = jar[refreshName];
    const auth = makeClient(config);
    let user;
    if (access) {
      const result = await auth.auth.getUser(access);
      if (!result.error) user = result.data.user;
    }
    if (!user && refresh) {
      const result = await auth.auth.refreshSession({ refresh_token: refresh });
      if (!result.error && result.data.session) {
        const verified = await auth.auth.getUser(result.data.session.access_token);
        if (!verified.error) {
          administrator(verified.data.user, config);
          user = verified.data.user;
          access = result.data.session.access_token;
          refresh = result.data.session.refresh_token;
          setSession(res, config, result.data.session);
        }
      }
    }
    if (!user) { setSession(res, config, null); throw new EditorError(401, '请先登录；未保存的修改仍保留在页面中，可先导出草稿。'); }
    administrator(user, config);
    return { client: makeClient(config, access), auth, access, refresh, user };
  }

  const site = async (req, res) => {
    securityHeaders(res);
    try {
      if (req.method !== 'GET') throw new EditorError(405, '不支持这个操作。');
      const config = getConfig();
      const data = await rpc(makeClient(config), 'portfolio_read');
      json(res, 200, data);
    } catch (error) { json(res, error instanceof EditorError ? error.status : 503, { error: error instanceof EditorError ? error.message : '云端内容暂时不可用。' }); }
  };

  const manage = async (req, res) => {
    securityHeaders(res);
    let config;
    try {
      config = getConfig();
      const action = new URL(req.url, config.origin).searchParams.get('action');
      if (req.headers['sec-fetch-site'] === 'cross-site' || (req.headers.origin && req.headers.origin !== config.origin)) throw new EditorError(403, '不允许从其他网站访问管理接口。');
      const read = ['session', 'history'].includes(action);
      if (req.method !== (read ? 'GET' : 'POST')) throw new EditorError(405, '不支持这个操作。');
      if (!read && req.headers.origin !== config.origin) throw new EditorError(403, '保存请求必须来自本站。');
      const input = read ? {} : await bodyOf(req);
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new EditorError(400, '请求格式无效。');
      const auth = makeClient(config);
      if (action === 'login') {
        if (typeof input.email !== 'string' || typeof input.password !== 'string' || input.password.length > 1024 || input.email.toLowerCase().trim() !== config.adminEmail.toLowerCase()) throw new EditorError(401, '邮箱或密码不正确。');
        const result = await auth.auth.signInWithPassword({ email: input.email.trim(), password: input.password });
        if (result.error || !result.data.session) throw new EditorError(result.error?.status === 429 ? 429 : 401, result.error?.status === 429 ? '尝试次数过多，请稍后再试。' : '邮箱或密码不正确。');
        administrator(result.data.user, config);
        setSession(res, config, result.data.session);
        json(res, 200, { ok: true }); return;
      }
      if (action === 'recover') {
        if (typeof input.email !== 'string' || input.email.trim().toLowerCase() !== config.adminEmail.toLowerCase()) throw new EditorError(400, '请填写管理员邮箱。');
        const { error } = await auth.auth.resetPasswordForEmail(input.email.trim(), { redirectTo: `${config.origin}/admin` });
        if (error) throw new EditorError(503, '重设邮件未能发送，请稍后重试或检查邮件服务配置。');
        json(res, 200, { ok: true, message: '已请求发送重设邮件，请检查邮箱和垃圾邮件文件夹。' }); return;
      }
      if (action === 'exchange') {
        if (typeof input.access_token !== 'string' || typeof input.refresh_token !== 'string') throw new EditorError(400, '重设链接无效。');
        const { data, error } = await auth.auth.getUser(input.access_token);
        if (error) throw new EditorError(401, '重设链接已失效，请重新请求邮件。');
        administrator(data.user, config);
        setSession(res, config, input);
        json(res, 200, { ok: true }); return;
      }
      if (action === 'logout') {
        // Clear this browser even if Supabase is paused. Invalidate its refresh session when possible.
        const jar = cookies(req);
        const [a, r] = cookieNames(config);
        if (jar[a] && jar[r]) {
          const result = await auth.auth.setSession({ access_token: jar[a], refresh_token: jar[r] });
          if (!result.error) await auth.auth.signOut({ scope: 'local' });
        }
        setSession(res, config, null);
        json(res, 200, { ok: true }); return;
      }
      const session = await authenticated(req, res, config);
      if (action === 'session') {
        json(res, 200, await rpc(session.client, 'portfolio_read')); return;
      }
      if (action === 'history') {
        json(res, 200, { versions: await rpc(session.client, 'portfolio_history') }); return;
      }
      if (action === 'password') {
        if (typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 128) throw new EditorError(422, '密码请使用 12–128 个字符。');
        const signed = await auth.auth.setSession({ access_token: session.access, refresh_token: session.refresh });
        if (signed.error) throw new EditorError(401, '登录已失效，请重新打开重设链接。');
        const updated = await auth.auth.updateUser({ password: input.password });
        if (updated.error) throw new EditorError(422, '密码未能更新，请换用更强的密码或重新请求链接。');
        await auth.auth.signOut({ scope: 'global' });
        setSession(res, config, null);
        json(res, 200, { ok: true }); return;
      }
      if (action === 'save') {
        const current = await rpc(session.client, 'portfolio_read');
        const content = validateContent(input.content, current.content);
        delete content.profile.reviewNotes;
        json(res, 200, await rpc(session.client, 'portfolio_save', { new_content: content, expected_revision: String(input.revision || '') })); return;
      }
      if (action === 'restore') {
        if (!/^\d{1,18}$/.test(String(input.version || ''))) throw new EditorError(422, '请选择有效的历史版本。');
        json(res, 200, await rpc(session.client, 'portfolio_restore', { version_revision: String(input.version), expected_revision: String(input.revision || '') })); return;
      }
      throw new EditorError(404, '未找到这个管理操作。');
    } catch (error) {
      json(res, error instanceof EditorError ? error.status : 503, { error: error instanceof EditorError ? error.message : '管理服务暂时不可用，未保存的修改仍保留在页面中。' });
    }
  };
  return { site, manage };
}
