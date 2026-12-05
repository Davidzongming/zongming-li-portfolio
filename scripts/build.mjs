import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { profile, experience, skills } from '../content.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'app.js', 'content.js', 'projects.js', 'styles.css', 'assets', 'admin.html', 'admin.js', 'admin.css', 'editor.js', 'editor.css']) await cp(path.join(root, file), path.join(out, file), { recursive: true });
const publicProfile = {...profile};
delete publicProfile.reviewNotes;
await writeFile(path.join(out,'content.js'),Object.entries({profile:publicProfile,experience,skills}).map(([key,value]) => `export const ${key} = ${JSON.stringify(value,null,2)};\n`).join('\n'));
// Update static metadata from the central identity configuration.
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const description = `${profile.name} — personal portfolio. Education, software engineering experience, data, and automation.`;
const html = (await readFile(path.join(out, 'index.html'), 'utf8'))
  .replace('</head>', '  <meta name="portfolio-mode" content="cloud" />\n  </head>')
  .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(profile.name)} — Portfolio</title>`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}" />`);
await writeFile(path.join(out, 'index.html'), html);
// Old route entry points contain only redirects into the single-page document.
for (const [route, hash] of [['work','experience'], ['about','education'], ['work/belong-careers','experience']]) {
  await mkdir(path.join(out,route), {recursive:true});
  await writeFile(path.join(out,route,'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/#${hash}"><title>Portfolio</title><a href="/#${hash}">View portfolio</a></html>`);
}
if (profile.resumePath) await cp(path.join(root, profile.resumePath), path.join(out, profile.resumePath));
console.log('Built portfolio UI in dist/ (cloud API must be hosted separately by Vercel). Nothing published.');
