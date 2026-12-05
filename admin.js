// Capture email-link credentials immediately and remove them from browser history.
const fragment = new URLSearchParams(location.hash.slice(1));
const recovery = fragment.get('type') === 'recovery' || fragment.get('type') === 'invite';
const linkTokens = fragment.has('access_token') ? { access_token: fragment.get('access_token'), refresh_token: fragment.get('refresh_token') } : null;
const linkError = fragment.get('error_description');
if (fragment.has('access_token') || fragment.has('error')) history.replaceState(null, '', '/admin');
const $ = selector => document.querySelector(selector);
let busy = false;

async function request(action, body) {
  const response = await fetch(`/api/manage?action=${action}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin', cache: 'no-store',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || '请求失败，请重试。');
    error.status = response.status;
    throw error;
  }
  return result;
}
function status(message, error = false) {
  $('#admin-status').textContent = message;
  $('#admin-status').dataset.error = String(error);
}
function lock(value) {
  busy = value;
  document.querySelectorAll('#admin-auth button').forEach(b => b.disabled = value);
}
async function openEditor(session) {
  // Importing the website only after login also prevents a flash of editing controls.
  const { renderPortfolio } = await import('./app.js');
  renderPortfolio(session.content);
  window.portfolioEditorTransport = {
    session: async () => session,
    save: (content, revision) => request('save', { content, revision }),
    history: () => request('history'),
    restore: (version, revision) => request('restore', { version, revision }),
    logout: async () => { await request('logout', {}); },
  };
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = '/editor.css'; document.head.append(link);
  $('#admin-auth').hidden = true; $('#admin-site').hidden = false;
  await import('./editor.js');
}

$('#admin-login').addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  const form = event.currentTarget;
  lock(true); status('正在登录…');
  try {
    await request('login', { email: form.elements.email.value.trim(), password: form.elements.password.value });
    form.elements.password.value = '';
    await openEditor(await request('session'));
  } catch (error) { status(error.message || '暂时无法登录，请重试。', true); }
  finally { lock(false); }
});
$('#admin-recover').addEventListener('click', async () => {
  if (busy) return;
  const email = $('#admin-login').elements.email;
  if (!email.reportValidity()) return;
  lock(true); status('正在请求重设邮件…');
  try { status((await request('recover', { email: email.value.trim() })).message); }
  catch (error) { status(error.message, true); }
  finally { lock(false); }
});
$('#admin-password').addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  const form = event.currentTarget;
  if (form.elements.password.value !== form.elements.confirm.value) { status('两次输入的密码不一致。', true); return; }
  lock(true); status('正在更新密码…');
  try {
    await request('password', { password: form.elements.password.value });
    form.reset(); form.hidden = true; $('#admin-login').hidden = false;
    status('密码已更新，请使用新密码登录。');
  } catch (error) { status(error.message, true); }
  finally { lock(false); }
});

try {
  if (linkError) throw new Error('邮件链接已失效，请重新请求。');
  if (linkTokens) await request('exchange', linkTokens);
  const session = await request('session');
  if (recovery && linkTokens) {
    $('#admin-password').hidden = false;
    $('#admin-description').textContent = '请为管理员账号设置新密码。';
    status('密码请使用至少 12 个字符。');
  } else await openEditor(session);
} catch (error) {
  $('#admin-login').hidden = false;
  if (error.status === 401 && !linkTokens && !linkError) status('请输入管理员邮箱和密码。');
  else status(error.message || '请登录管理员账号。', true);
}
