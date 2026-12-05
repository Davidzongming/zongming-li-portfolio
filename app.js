import { profile as initialProfile, experience as initialExperience, skills as initialSkills } from './content.js';
import { projects } from './projects.js';
let profile = initialProfile;
let experience = initialExperience;
let skills = initialSkills;
let pageReady = false;

const $ = (selector, root = document) => root.querySelector(selector);
const cloudMode = document.querySelector('meta[name="portfolio-mode"]')?.content === 'cloud';
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const external = (href, label, classes = '', editPath = '') => `<a ${editPath ? `data-edit-link="${editPath}"` : ''} class="${classes}" href="${escape(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(label)} (opens in a new tab)">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const anchor = (id, label, classes = '') => `<a class="${classes}" href="#${id}">${label}</a>`;
const resume = (classes = 'button') => profile.resumePath
  ? `<a class="${classes}" href="${escape(profile.resumeViewerPath || profile.resumePath)}">View Resume <span aria-hidden="true">→</span></a>`
  : anchor('contact', 'Resume availability', classes);
const field = (value, path, label, format = 'text') => `<span data-edit="${path}" data-edit-label="${escape(label)}" data-edit-format="${format}">${escape(value)}</span>`;
const email = () => `<span class="email-address">${field(profile.email,'profile.email','邮箱')}</span>`;
const githubLabel = () => profile.github.replace(/^https?:\/\//,'').replace(/\/$/,'');
const sections = [
  ['home', 'Home'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
];
history.scrollRestoration = 'auto';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function chrome() {
  const localEditorLink = cloudMode ? '<a class="text-link" href="/admin">编辑网站</a>' : ['127.0.0.1','localhost'].includes(location.hostname) && !document.querySelector('script[src="/editor.js"]')
    ? '<a class="text-link" href="http://127.0.0.1:4186/?edit=1">编辑内容</a>' : '';
  $('#header').innerHTML = `
    <div class="header-inner">
      ${anchor('home', escape(profile.name), 'brand')}
      <nav aria-label="Main navigation">${sections.map(([id,label]) => `<a href="#${id}" data-section="${id}" ${id === 'home' ? 'aria-current="location"' : ''}>${label}</a>`).join('')}</nav>
    </div>`;
  $('#footer').innerHTML = `
    <div class="footer-inner">
      <p>© ${new Date().getFullYear()} ${escape(profile.name)} <span class="footer-separator" aria-hidden="true">·</span> ${escape(profile.location)}</p>
      <div class="footer-actions">${localEditorLink}${anchor('home', 'Back to top ↑', 'text-link')}</div>
    </div>`;
}

function introduction() {
  return `
    <section id="home" class="container home-intro" aria-labelledby="name-heading" tabindex="-1">
      <div class="intro-copy">
        <div class="hero-identity">
          <p class="greeting">Hi, I’m</p>
          <h1 id="name-heading">${field(profile.name,'profile.name','姓名')}</h1>
          <p class="intro-subtitle">${field(profile.headline,'profile.headline','专业简介')}<br>${field(profile.education.school,'profile.education.school','学校')}</p>
        </div>
        <div class="intro-details">
          <p class="intro-description">${field(profile.introduction,'profile.introduction','个人介绍')}</p>
          <div class="intro-actions">${anchor('experience', 'View Experience', 'button button-primary')}${resume()}</div>
          <div class="intro-contact">
            <div class="social-links">${profile.github ? external(profile.github,githubLabel(),'','profile.github') : ''}${profile.linkedin ? external(profile.linkedin,'LinkedIn','','profile.linkedin') : ''}</div>
            <p>${email()}</p>
          </div>
        </div>
      </div>
    </section>`;
}

function experienceCard(item, index) {
  return `
    <article class="experience-card" id="${item.id}" data-edit-experience="${index}">
      <div class="experience-top"><div><h3>${field(item.company,`experience.${index}.company`,'公司 / 项目名称')}</h3><p class="role-name">${field(item.role,`experience.${index}.role`,'职位')}</p></div><p class="dates">${field(item.dates,`experience.${index}.dates`,'起止时间')}</p></div>
      <p class="experience-summary" ${item.summary ? '' : 'data-empty'}>${field(item.summary,`experience.${index}.summary`,'工作概述')}</p>
      <ul class="experience-bullets" data-edit-list="experience.${index}.bullets" data-edit-list-label="成果">${item.bullets.map((text,i) => `<li>${field(text,`experience.${index}.bullets.${i}`,'成果要点')}</li>`).join('')}</ul>
      <p class="technology-list" ${item.stack.length ? '' : 'data-empty'}><strong>Tools:</strong> ${field(item.stack.join(' · '),`experience.${index}.stack`,'使用工具（用 · 或逗号分隔）','list')}</p>
    </article>`;
}

function experienceSection() {
  return `
    <section id="experience" class="container experience-section" aria-labelledby="experience-heading" tabindex="-1">
      <h2 id="experience-heading">Experience</h2>
      <div class="experience-list" aria-label="Experience in reverse chronological order">${experience.map(experienceCard).join('')}</div>
    </section>`;
}

function projectsSection() {
  return `
    <section id="projects" class="container section experience-section" aria-labelledby="projects-heading" tabindex="-1">
      <h2 id="projects-heading">Projects</h2>
      <div class="experience-list" aria-label="Personal projects">${projects.map(item => `
        <article class="experience-card" id="${escape(item.id)}">
          <div class="experience-top"><div><h3>${escape(item.title)}</h3></div>${external(item.githubUrl, 'View on GitHub', 'text-link')}</div>
          <p class="experience-summary">${escape(item.description)}</p>
          <p class="technology-list"><strong>Tools:</strong> ${escape(item.technologies.join(' · '))}</p>
        </article>`).join('')}
      </div>
    </section>`;
}

function educationSection() {
  const ed = profile.education;
  return `
    <section id="education" class="container section education-section" aria-labelledby="education-heading" tabindex="-1">
      <h2 id="education-heading">Education</h2>
      <div class="education-card">
      <div class="education-main"><div><h3>${field(ed.school,'profile.education.school','学校')}</h3><p class="degree">${field(ed.degree,'profile.education.degree','学位 / 专业')}</p></div><div class="education-dates"><p>${field(ed.graduation,'profile.education.graduation','毕业时间')}</p><p>GPA: ${field(ed.gpa,'profile.education.gpa','GPA')}</p></div></div>
      <h4 class="coursework-heading">Selected coursework</h4>
      <ul class="coursework" data-edit-list="profile.education.coursework" data-edit-list-label="课程">${ed.coursework.map((course,i) => `<li>${field(course,`profile.education.coursework.${i}`,'课程名称')}</li>`).join('')}</ul>
      </div>
    </section>`;
}

function skillsSection() {
  return `
    <section id="skills" class="container section skills-section" aria-labelledby="skills-heading" tabindex="-1">
      <h2 id="skills-heading">Technical skills</h2>
      <div class="skills-grid">${skills.map(([,title,items],index) => `<div class="skill-group"><h3>${field(title,`skills.${index}.1`,'技能分组')}</h3><ul data-edit-list="skills.${index}.2" data-edit-list-label="技能">${items.map((skill,i) => `<li>${field(skill,`skills.${index}.2.${i}`,'技能')}</li>`).join('')}</ul></div>`).join('')}</div>
    </section>`;
}

function contactSection() {
  return `
    <section id="contact" class="container section contact-section" aria-labelledby="contact-heading" tabindex="-1">
      <h2 id="contact-heading">Contact & resume</h2>
      <dl class="contact-list">
        <div><dt>Email</dt><dd>${email()}</dd></div>
        <div><dt>GitHub</dt><dd>${profile.github ? external(profile.github,githubLabel(),'','profile.github') : ''}</dd></div>
        ${profile.linkedin ? `<div><dt>LinkedIn</dt><dd>${external(profile.linkedin,'LinkedIn','','profile.linkedin')}</dd></div>` : ''}
        <div><dt>Based in</dt><dd>${field(profile.location,'profile.location','所在地')}</dd></div>
        <div id="resume"><dt>Resume</dt><dd>${resume('text-link')}</dd></div>
      </dl>
    </section>`;
}

function anchorTarget(hash) {
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; }
}

export function getPortfolioContent() {
  return structuredClone({profile,experience,skills});
}
export function renderPortfolio(content) {
  ({profile,experience,skills} = structuredClone(content));
  chrome();
  $('#main').innerHTML = introduction() + experienceSection() + projectsSection() + educationSection() + skillsSection() + contactSection();
  document.title = `${profile.name} — Portfolio`;
  $('meta[name="description"]').content = `${profile.name} — education, software engineering experience, data, automation, and contact details in one place.`;
  if (pageReady) { measureHeader(); activeSection = ''; scheduleNavigationUpdate(); }
}
renderPortfolio({profile,experience,skills});

// Keep old bookmarks useful while the public site now lives on one page.
const pathname = location.pathname.replace(/\/$/, '') || '/';
const legacy = {'/work':'#experience', '/about':'#education', '/work/belong-careers':'#experience'};
if (legacy[pathname]) {
  const hash = location.hash && anchorTarget(location.hash) ? location.hash : legacy[pathname];
  history.replaceState(history.state,'','/'+hash);
}

let headerHeight = 0;
let queuedFrame = false;
let activeSection = '';
function measureHeader() {
  headerHeight = Math.ceil($('#header').getBoundingClientRect().height);
  document.documentElement.style.setProperty('--header-height',`${headerHeight}px`);
  scheduleNavigationUpdate();
}
function updateNavigation() {
  queuedFrame = false;
  let active = 'home';
  const threshold = headerHeight + 80;
  for (const [id] of sections) {
    if (document.getElementById(id).getBoundingClientRect().top <= threshold) active = id;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) active = 'contact';
  if (active === activeSection) return;
  activeSection = active;
  document.querySelectorAll('nav [data-section]').forEach(link => {
    if (link.dataset.section === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  // Keep the selected link visible inside a narrow mobile navigation strip.
  const nav = $('nav');
  const selected = $(`nav [data-section="${active}"]`);
  if (nav.scrollWidth > nav.clientWidth) {
    const navRect = nav.getBoundingClientRect();
    const rect = selected.getBoundingClientRect();
    if (rect.left < navRect.left) nav.scrollLeft -= navRect.left - rect.left;
    else if (rect.right > navRect.right) nav.scrollLeft += rect.right - navRect.right;
  }
}
function scheduleNavigationUpdate() {
  if (!queuedFrame) { queuedFrame = true; requestAnimationFrame(updateNavigation); }
}
measureHeader();
pageReady = true;
new ResizeObserver(measureHeader).observe($('#header'));
window.addEventListener('scroll',scheduleNavigationUpdate,{passive:true});
window.addEventListener('resize',scheduleNavigationUpdate,{passive:true});

function scrollToSection(hash, smooth = false, focus = false) {
  const target = anchorTarget(hash);
  if (!target) return;
  measureHeader();
  const top = Math.max(0,Math.round(target.getBoundingClientRect().top + scrollY - headerHeight - 20));
  window.scrollTo({top,behavior:smooth && !reduceMotion.matches ? 'smooth' : 'instant'});
  if (focus) target.focus({preventScroll:true});
  scheduleNavigationUpdate();
}
let pendingAnchorFrame;
function restoreSection() {
  cancelAnimationFrame(pendingAnchorFrame);
  pendingAnchorFrame = requestAnimationFrame(() => {
    if (location.hash) scrollToSection(location.hash);
    else window.scrollTo({top:0,behavior:'instant'});
  });
}
window.addEventListener('hashchange',restoreSection);
window.addEventListener('popstate',restoreSection);

document.addEventListener('click', event => {
  if (event.target.closest('[contenteditable]')) return;
  const link = event.target.closest('a[href^="#"]');
  if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    const target = anchorTarget(link.hash);
    if (!target) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState({},'',link.hash);
    scrollToSection(link.hash,true,true);
  }
});

// Real hash links preserve browser history and the existing page DOM.
// Avoid overriding browser position restoration on return from the PDF reader.
const navigationType = performance.getEntriesByType('navigation')[0]?.type;
if (location.hash && navigationType !== 'back_forward') {
  if (document.readyState === 'complete') restoreSection();
  else window.addEventListener('load',restoreSection,{once:true});
}

// The deployed build keeps its original content.js as a static fallback.
// Cloud failures must never replace it with an empty page or enable editing stale data.
if (cloudMode && !['/admin','/admin/','/admin.html'].includes(location.pathname)) {
  void (async () => {
    try {
      const response = await fetch('/api/site', {cache:'no-store',signal:AbortSignal.timeout(6000)});
      if (!response.ok) return;
      const result = await response.json();
      if (!result.content?.profile?.name || !Array.isArray(result.content.experience) || !Array.isArray(result.content.skills)) return;
      const y = scrollY;
      renderPortfolio(result.content);
      if (location.hash && y < 5) restoreSection();
      else window.scrollTo({top:y,behavior:'instant'});
    } catch { /* Keep the build's static snapshot during outages or free-plan pauses. */ }
  })();
}
