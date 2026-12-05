import { getPortfolioContent, renderPortfolio } from './app.js';

const $ = selector => document.querySelector(selector);
const transport = window.portfolioEditorTransport;
let base = getPortfolioContent();
let draft = structuredClone(base);
let revision;
let token;
let editing = false;
let dirty = false;
let busy = false;

const bar = document.createElement('aside');
bar.id = 'editor-toolbar';
bar.setAttribute('aria-label',transport ? '在线网站编辑' : '本地网站编辑');
bar.innerHTML = `
  <div class="editor-bar-info"><strong>本地内容编辑</strong><span id="editor-status" role="status" aria-live="polite">正在连接…</span></div>
  <div class="editor-bar-actions">
    <button id="editor-start" disabled>编辑内容</button>
    <button id="editor-links" hidden>资料与链接</button>
    <button id="editor-save" hidden disabled>保存更改</button>
    <button id="editor-undo" hidden disabled>撤销未保存修改</button>
    <button id="editor-done" hidden>完成编辑</button>
  </div>`;
document.body.append(bar);
if (transport) bar.querySelector('strong').textContent = '在线内容编辑';
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--editor-bar-height',`${Math.ceil(bar.getBoundingClientRect().height)}px`);
}).observe(bar);
const dialogs = document.createElement('div');
dialogs.innerHTML = `
  <dialog id="editor-links-dialog" aria-labelledby="editor-links-title">
    <form id="editor-links-form">
      <h2 id="editor-links-title">资料与链接</h2>
      <label>邮箱<input name="email" type="email" required maxlength="254"></label>
      <label>GitHub 链接<input name="github" type="url" required maxlength="2000"></label>
      <label>LinkedIn 链接（可留空）<input name="linkedin" type="url" maxlength="2000"></label>
      <label>所在地<input name="location" maxlength="200"></label>
      <div class="editor-dialog-actions"><button type="button" id="editor-links-cancel">取消</button><button type="submit">应用到预览</button></div>
    </form>
  </dialog>
  <dialog id="editor-exit-dialog" aria-labelledby="editor-exit-title">
    <h2 id="editor-exit-title">还有未保存的修改</h2>
    <p>保存后会更新网站；放弃则恢复到上次保存的内容。</p>
    <div class="editor-dialog-actions"><button id="editor-keep">继续编辑</button><button id="editor-discard">放弃修改并退出</button><button id="editor-save-exit">保存并退出</button></div>
  </dialog>`;
document.body.append(dialogs);

function message(text, error = false) {
  $('#editor-status').textContent = text;
  bar.classList.toggle('editor-error',error);
}
function controls() {
  $('#editor-start').hidden = editing;
  for (const id of ['editor-links','editor-save','editor-undo','editor-done']) $('#'+id).hidden = !editing;
  $('#editor-save').disabled = !dirty || busy;
  $('#editor-undo').disabled = !dirty || busy;
  $('#editor-links').disabled = busy;
  $('#editor-done').disabled = busy;
  document.querySelectorAll('[data-editor-control]').forEach(button => button.disabled = busy);
  document.querySelectorAll('[data-edit]').forEach(field => {
    if (editing) field.setAttribute('contenteditable',busy ? 'false' : 'plaintext-only');
    else field.removeAttribute('contenteditable');
  });
}
function markDirty() { dirty = true; controls(); message('有未保存的修改'); }
function get(path) { return path.split('.').reduce((value,key) => value[key],draft); }
function set(path,value) {
  const keys = path.split('.');
  const key = keys.pop();
  keys.reduce((result,part) => result[part],draft)[key] = value;
}
function button(label, action) {
  const result = document.createElement('button');
  result.type = 'button';
  result.dataset.editorControl = '';
  result.textContent = label;
  result.addEventListener('click',action);
  return result;
}
function redraw() {
  const y = window.scrollY;
  const sectionId = document.querySelector('nav [aria-current]')?.dataset.section;
  const sectionTop = sectionId ? document.getElementById(sectionId).getBoundingClientRect().top : 0;
  renderPortfolio(draft);
  if (editing) decorate();
  controls();
  const newSectionTop = sectionId ? document.getElementById(sectionId).getBoundingClientRect().top : 0;
  window.scrollTo({top:y + newSectionTop - sectionTop,behavior:'instant'});
}
function decorate() {
  document.body.classList.add('editor-mode');
  document.querySelectorAll('[data-edit]').forEach(field => {
    field.setAttribute('contenteditable','plaintext-only');
    field.setAttribute('role','textbox');
    field.setAttribute('aria-label',field.dataset.editLabel);
    field.setAttribute('title',`${field.dataset.editLabel}：点击直接修改`);
    field.spellcheck = false;
  });
  document.querySelectorAll('[data-edit-list]').forEach(list => {
    const path = list.dataset.editList;
    const label = list.dataset.editListLabel;
    [...list.children].forEach((item,index) => {
      const remove = button('删除',() => { get(path).splice(index,1); markDirty(); redraw(); });
      remove.className = 'editor-item-remove';
      remove.setAttribute('aria-label',`删除${label} ${index+1}`);
      item.append(remove);
    });
    const add = button(`+ 添加${label}`,() => {
      const values = get(path);
      values.push('');
      markDirty(); redraw();
      const targetPath = `${path}.${values.length-1}`;
      requestAnimationFrame(() => {
        const field = document.querySelector(`[data-edit="${targetPath}"]`);
        field?.scrollIntoView({block:'center',behavior:'instant'});
        field?.focus({preventScroll:true});
      });
    });
    add.className = 'editor-add-item';
    list.insertAdjacentElement('afterend',add);
  });
  document.querySelectorAll('[data-edit-experience]').forEach(card => {
    const index = Number(card.dataset.editExperience);
    const actions = document.createElement('div');
    actions.className = 'editor-card-actions';
    const remove = button('删除这段经历',() => { draft.experience.splice(index,1); markDirty(); redraw(); });
    remove.setAttribute('aria-label',`删除经历：${draft.experience[index].company || '新经历'}`);
    actions.append(remove);
    card.prepend(actions);
  });
  const addExperience = button('+ 添加一段经历',() => {
    const index = 0;
    draft.experience.unshift({id:`exp-${crypto.randomUUID().slice(0,8)}`,company:'',role:'',dates:'',categories:[],summary:'',bullets:[],stack:[]});
    markDirty(); redraw();
    requestAnimationFrame(() => {
      const field = document.querySelector(`[data-edit="experience.${index}.company"]`);
      field?.scrollIntoView({block:'center',behavior:'instant'});
      field?.focus({preventScroll:true});
    });
  });
  addExperience.className = 'editor-add-experience';
  $('.experience-list').append(addExperience);
}

$('#editor-start').addEventListener('click',() => {
  editing = true;
  draft = structuredClone(base);
  redraw();
  message('点击虚线框修改文字；条目可增删，完成后保存。');
});
$('#editor-undo').addEventListener('click',() => {
  draft = structuredClone(base); dirty = false; redraw(); message('已撤销本次未保存的修改');
});
function finish() {
  editing = false; dirty = false; draft = structuredClone(base);
  document.body.classList.remove('editor-mode');
  redraw(); message(transport ? '浏览模式 · 当前内容已保存到线上' : '浏览模式 · 当前内容与项目文件一致');
}
$('#editor-done').addEventListener('click',() => dirty ? $('#editor-exit-dialog').showModal() : finish());
$('#editor-keep').addEventListener('click',() => $('#editor-exit-dialog').close());
$('#editor-discard').addEventListener('click',() => { $('#editor-exit-dialog').close(); finish(); });
$('#editor-save-exit').addEventListener('click',() => { $('#editor-exit-dialog').close(); save(true); });
$('#editor-save').addEventListener('click',() => save(false));

async function save(exit) {
  if (busy || !dirty) return;
  busy = true; controls(); message('正在保存到网站…');
  try {
    let result;
    if (transport) result = await transport.save(draft,revision);
    else {
      const response = await fetch('/api/editor/content',{
        method:'POST',headers:{'Content-Type':'application/json','X-Portfolio-Editor':token},
        body:JSON.stringify({content:draft,revision}),
      });
      result = await response.json();
      if (!response.ok) throw new Error(result.error || '保存失败，修改仍保留在页面中。');
    }
    revision = result.revision;
    base = result.content;
    draft = structuredClone(base);
    dirty = false;
    if (exit) finish(); else { redraw(); message(transport ? '已保存到线上 · 已自动保留上次内容备份' : '已保存到项目文件 · 已自动保留上次内容备份'); }
  } catch (error) { message(error.message || '保存失败，未保存的修改仍保留在页面中。',true); }
  finally { busy = false; controls(); }
}

document.addEventListener('input',event => {
  const field = event.target.closest('[data-edit]');
  if (!editing || busy || !field) return;
  const value = field.innerText;
  set(field.dataset.edit,field.dataset.editFormat === 'list' ? value.split(/[·,，;；\n]/).map(item=>item.trim()).filter(Boolean) : value);
  markDirty();
});
document.addEventListener('focusout',event => {
  const field = event.target.closest('[data-edit]');
  if (!editing || !field) return;
  const value = get(field.dataset.edit);
  document.querySelectorAll('[data-edit]').forEach(other => {
    if (other.dataset.edit === field.dataset.edit) other.textContent = Array.isArray(value) ? value.join(' · ') : value;
  });
});
document.addEventListener('keydown',event => {
  const field = event.target.closest('[data-edit]');
  if (editing && field && event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); field.blur(); }
});

function openLinks() {
  const form = $('#editor-links-form');
  for (const key of ['email','github','linkedin','location']) form.elements.namedItem(key).value = draft.profile[key] || '';
  $('#editor-links-dialog').showModal();
}
$('#editor-links').addEventListener('click',openLinks);
$('#editor-links-cancel').addEventListener('click',() => $('#editor-links-dialog').close());
$('#editor-links-form').addEventListener('submit',event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  for (const key of ['email','github','linkedin','location']) draft.profile[key] = form.elements.namedItem(key).value.trim() || (key === 'linkedin' ? null : '');
  $('#editor-links-dialog').close(); markDirty(); redraw();
});
document.addEventListener('click',event => {
  if (!editing) return;
  const link = event.target.closest('[data-edit-link]');
  if (link) { event.preventDefault(); event.stopPropagation(); openLinks(); }
},true);
window.addEventListener('beforeunload',event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});

if (transport) {
  const confirmation = document.createElement('dialog');
  confirmation.id = 'editor-confirm-dialog';
  confirmation.innerHTML = '<h2>确认操作</h2><p id="editor-confirm-text"></p><div class="editor-dialog-actions"><button type="button" id="editor-confirm-cancel">取消</button><button type="button" id="editor-confirm-accept">确认</button></div>';
  document.body.append(confirmation);
  const confirmAction = text => new Promise(resolve => {
    $('#editor-confirm-text').textContent = text;
    let accepted = false;
    const onClose = () => resolve(accepted);
    confirmation.addEventListener('close',onClose,{once:true});
    $('#editor-confirm-accept').onclick = () => { accepted = true; confirmation.close(); };
    $('#editor-confirm-cancel').onclick = () => confirmation.close();
    confirmation.showModal();
  });
  const historyDialog = document.createElement('dialog');
  historyDialog.id = 'editor-history-dialog';
  historyDialog.innerHTML = '<h2>历史版本</h2><p>保留最近 50 次保存之前的内容。恢复也会备份当前版本。</p><div id="editor-versions"></div><button type="button" id="editor-history-close">关闭</button>';
  document.body.append(historyDialog);
  $('#editor-history-close').addEventListener('click',() => historyDialog.close());
  const actions = bar.querySelector('.editor-bar-actions');
  actions.append(button('导出内容 / 草稿',() => {
    const blob = new Blob([JSON.stringify({format:'zongmingli-portfolio-v1',exportedAt:new Date().toISOString(),revision,unsavedDraft:dirty,content:dirty ? draft : base},null,2)+'\n'],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `zongmingli-content-${new Date().toISOString().slice(0,10)}${dirty ? '-draft' : ''}.json`;
    link.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
    message(dirty ? '已导出草稿；线上内容尚未改变' : '已导出当前保存内容');
  }));
  actions.append(button('历史版本',async () => {
    if (busy) return;
    busy = true; controls();
    try {
      const {versions} = await transport.history();
      const list = $('#editor-versions'); list.replaceChildren();
      if (!versions.length) list.textContent = '尚无历史版本。第一次保存后会出现。';
      for (const version of versions) {
        const row = document.createElement('p');
        row.textContent = `版本 ${version.revision} · ${new Date(version.savedAt).toLocaleString()} `;
        row.append(button('恢复此版本',async () => {
          if (busy || !await confirmAction(dirty ? '当前有未保存修改。请先导出草稿；恢复会替换当前草稿和线上内容。继续？' : '将这个历史版本恢复到线上？当前线上内容会自动备份。')) return;
          busy = true; controls();
          try {
            const result = await transport.restore(version.revision,revision);
            revision = result.revision; base = result.content; draft = structuredClone(base); dirty = false;
            historyDialog.close(); redraw(); message('已恢复历史版本并保存到线上');
          } catch (error) { message(error.message,true); }
          finally { busy = false; controls(); }
        }));
        list.append(row);
      }
      historyDialog.showModal();
    } catch (error) { message(error.message,true); }
    finally { busy = false; controls(); }
  }));
  actions.append(button('退出登录',async () => {
    if (busy || (dirty && !await confirmAction('还有未保存的修改。确认放弃并退出登录？'))) return;
    busy = true; controls();
    try { await transport.logout(); dirty = false; location.replace('/admin'); }
    catch (error) { message(error.message,true); busy = false; controls(); }
  }));
}

try {
  let session;
  if (transport) session = await transport.session();
  else {
    const response = await fetch('/api/editor/session',{cache:'no-store'});
    session = await response.json();
    if (!response.ok) throw new Error(session.error || '无法连接本地编辑服务。');
  }
  ({revision,token} = session);
  base = session.content; draft = structuredClone(base);
  renderPortfolio(base);
  $('#editor-start').disabled = false;
  message(transport ? '已登录 · 保存后更新线上网站' : '点“编辑内容”即可修改，普通预览不会显示编辑控件。');
  if (transport || new URLSearchParams(location.search).get('edit') === '1') $('#editor-start').click();
} catch (error) { message(error.message || '无法连接本地编辑服务。',true); }
