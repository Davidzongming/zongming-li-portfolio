# Portfolio preferences

接手先读 [HANDOFF.md](HANDOFF.md)，其中记录当前 V8 真实后台、已发布网站与自有域名状态、最新要求、编辑权限边界、验证记录与待解释的问题。读取磁盘上的 `content.js` 后再改内容，避免覆盖用户通过 UI 保存的信息。后续完成实质变更时同步更新交接记录。以下分版条目按时间排列，新版要求覆盖旧版冲突内容。

- Public name: **Zongming Li**, explicitly confirmed by the user. Use `zongmingli` for project identifiers. The blueprint's “Qi Wang” label is incorrect.
- Keep public identity, education, links, and resume path in `content.js`.
- Keep the stable `/resume.pdf` URL. The user approved the October 28 version and intends to replace the PDF later.
- Keep Careers' development-site testing fact in its first achievement. The separate green status badge was removed by the user's V7 request; do not restore it. Do not claim production launch. Training, if mentioned later, is **Planned**.
- Georgia Tech wording is unconfirmed; retain the resume's Emory wording until confirmed.
- Work locally. Do not publish, deploy, or push unless the user authorizes it later.
- The neighboring housing-analysis repository contains unrelated uncommitted work; preserve it.

## Confirmed design feedback — October 29, 2026

- Preserve previous versions before making a new visual iteration. V1 and V2 are in sibling `portfolio-v1/` and `portfolio-v2/` directories; do not change them when editing the active version.
- Make Zongming Li the largest text on Home. Use a readable personal introduction, not oversized promotional slogans.
- Prefer a plain light background, dark text, and restrained link color. Avoid gradients, glowing panels, code symbols, decorative diagrams, and advertising-style language.
- Give experience, demonstrated capabilities, technical skills, and GitHub links meaningful size and prominence.
- Work and About use modest descriptive headings. Education and Skills are main sections, not small sidebar labels.
- Show the actual email address directly. Do not replace contact information with a “Let’s Talk” button or require opening an email app to see it.
- Remove the decorative Interface/Data/Automation controls. Retain only interactions with clear content or navigation outcomes.

## V3 feedback — latest direction

- All resume links say **View Resume** and open the approved PDF for viewing, without forcing a download. Keep the shared configurable resume path.
- The in-app browser's native PDF view was blank, so View Resume uses `profile.resumeViewerPath` and a local PDF.js reader that loads `profile.resumePath`. Replacing the PDF must keep the reader current without copying resume text or generating static preview images.
- Remove Home's Currently section. Work's start/end dates, including Present, are the source for employment status; do not add a separate current-job field.
- Add restrained color and charcoal sections to the light background. Avoid an entirely white page, while retaining readable type and avoiding gradients or flashy decorations.
- Give each Work experience a distinct card. Present About's education, skill groups, and contact details as clear cards too.

## V4 feedback — latest content direction

- Navigation and page title say **Experience**. Keep `/work` as the existing route.
- Home has no Selected Experience list. The main **View Experience** button goes to the full experience page; retain Areas I work in.
- Each experience card shows company, dates, role, one short summary, accomplishment bullets, and a short Tools line. Do not render Demonstrated Skills or a separate strengths section.
- Use documented quantities and outcomes where available. Do not invent metrics for roles without source evidence.
- Remove case-study content and links from the active public site, including detailed workflows and security explanations. Old case-study URLs return to Experience. Archived versions remain local snapshots.
- LinkedIn URL is the exact hyperlink embedded in the approved resume: https://www.linkedin.com/in/zongming-li-a2b382316/. Keep it in the central configuration and show it on Home, About, and the footer.

## V5 feedback — single-page layout

- The portfolio is one continuous page: Home introduction → Experience → Education → Technical skills → Contact & resume.
- Use native section links (`#home`, `#experience`, `#education`, `#skills`, `#contact`), with sticky navigation and active-section highlighting. Do not swap page content on navigation.
- Avoid repetition: keep one brief introduction; remove the separate About biography and Areas I work in cards, since experience demonstrates the work and Technical skills lists the tools.
- Keep the card design and source-supported experience bullets. Resume viewing remains a separate document reader, not an extra portfolio section/page of duplicated content.
- Legacy `/work`, `/about`, and former case-study addresses should resolve to the relevant section in the long page.
- Preserve V4 in sibling `portfolio-v4/`. Earlier version preferences above are historical where this single-page direction supersedes them.

## V6 feedback — section heading hierarchy

- Experience is a standalone large section heading above every experience card. No descriptive subtitle, colored heading banner, role count, or category filters.
- Always display all four experiences. Remove the filtering UI and its JavaScript/CSS behavior.
- Education is also a standalone large heading outside the school-information card, matching the hierarchy and size of Technical skills.
- Keep the existing single-page section anchors and experience content unchanged. V5 is preserved in sibling `portfolio-v5/`.

## V7 feedback — local visual content editing

- The user wants to make routine content changes through the website UI, including internship dates, without asking the assistant or editing code.
- Local editor: `npm run edit`, loopback port 4186. The Chinese Finder launcher `打开本地编辑器.command` starts/opens it. Normal localhost preview links to it in the footer.
- In edit mode, inline text, dates, achievements, education, skills, and contact fields are editable; list entries and whole experiences can be added or removed. Links have a small form. Save writes validated content to `content.js`, with atomic replacement, an automatic backup, and revision checks.
- Editing code, UI, and write endpoints are excluded from the static public build. Do not claim that online account-based author permissions are configured; this is local editing.
- Remove the separate green Careers development-site badge. The first Belong achievement still accurately states that the screens were tested on the development site. Do not imply production launch.
- Preserve V6 in sibling `portfolio-v6/`. Keep the document PDF separate from editable website copy.

## V8 — authenticated online editing (October 30, 2026)

- User requested a plan first, then registered accounts and specified administrator email `lzm041201@gmail.com`. Implementation may proceed; public deployment still awaits final confirmation.
- V7 is preserved in sibling `portfolio-v7/` with 83 file hashes in `v7-snapshot.sha256.json`. V1–V7 are immutable snapshots.
- Current code supports Supabase email/password auth through same-origin server APIs and Vercel Functions. The existing editor UI is shared between local and cloud transports; keep local saves writing `content.js`.
- Bind administration to a confirmed user UUID as well as the confirmed administrator email. Disable public signup in the real Supabase project; hiding registration in the UI alone is insufficient.
- The cloud runtime uses only a publishable/anon key and the user's verified JWT. Never request or put a service-role key in the browser or this app's runtime config.
- Online saves belong in the database. Local content is the initial import/static fallback. Export and import current cloud content before future source edits; never overwrite newer online content with a seed.
- Cloud history keeps 50 prior saves. Restore also backs up current content and uses revision checks.
- Free-plan failures preserve the build-time static snapshot; this may be older than the last online save. Do not promise automatic latest-content offline backup.
- `ADMIN-SETUP.md` tracks cloud provisioning and real-service acceptance. Local/API/PGlite tests do not prove the real hosted login, signup restriction, or SMTP is configured.
- Initial connected Supabase organization was `niccChen's Org`; user explicitly said it is not theirs and would switch the connection. Do not modify that organization or its existing project. Confirm the user's own organization after reconnection.
- Earlier implementation-only progress is superseded by the provisioning and real-acceptance update below. Public deployment still requires final user approval.


## V8 cloud provisioning and real acceptance — current update

Own Supabase project kvrsnwuertzueiaxyfvf is initialized through the user's logged-in Dashboard (MCP remains wrongly scoped). Signup/anonymous login disabled, email confirmed administrator pinned. Actual login, date save/reload, stale-window conflict, history restore and logout passed. Active cloud revision 4 matches all original local public content; content.js/PDF were not changed. Do not rerun initial migrations/seed over newer edits.

Apply all supabase/migrations SQL in sorted order for a fresh database. The PT409 migration fixes real PostgREST retry behavior: never use SQLSTATE 40001 for expected content-version conflicts. The platform-event-trigger migration revokes unnecessary visitor EXECUTE; the automatic RLS event trigger itself remains. Security Advisor rerun: 0 errors, 1 warning for paid leaked-password protection, 3 info entries for intentionally policy-free deny-all private tables. No upgrade authorized.

Recovery API returned200 and Auth logged mail.send. The user subsequently confirmed receipt with a screenshot; the notification was delayed. Resend was registered by the user via Google but is not connected. The user then confirmed the requested password reset and new-password login both succeeded. This recovery flow is user-verified; credentials were never read by the agent. Default SMTP remains; do not promise guaranteed delivery or claim Resend is connected. Do not read/change passwords; have the user perform credential entry and submission.

Vercel project prj_mKiOV4V2CLByt7WXRxCVdpYZgNBD in team team_p1uAeevFFWkKS04S2xu7RPk0 is linked, Node24.x, Development vars only, no deployment. Production origin/env and exact Auth callbacks require the final URL. Local cloud preview4187 connects real Supabase, not a hosted Vercel site. Preserve the user's4186 service. Public deployment still awaits final approval. See HANDOFF.md / ADMIN-SETUP.md / QA.md for authoritative current details.

## V8 production release — latest authorization and result

User explicitly approved production publication to the free Vercel domain. It is now live at https://zongmingli-portfolio.vercel.app/ with /admin for edits; deployment dpl_4yzHCqWDRGJvgCG6njKvLxVY2g9r READY. This supersedes earlier no-deployment/pending-approval progress. Production and Development have separate configuration, Preview is not connected to the real admin backend. Production Auth Site URL and precise allow list include the HTTPS /admin; localhost callback retained. Standard Protection leaves production public and previews protected.

User personally logged into hosted /admin. Actual hosted save/reload/public-update/history-restore passed, final revision6 equals original content. Local content.js and PDF remain identical to V7. Deployment source content.js uses sanitized dist/content.js (reviewNotes removed); original upload was auto-review rejected, and the approved safer sanitized content was used. Never upload internal notes/env/backups/docs just to repeat this deployment. No Git repo, push, purchase, custom domain, Resend integration or paid upgrade.

User asks about a personal domain: current free domain already works. A purchased domain is optional; bind DNS/HTTPS and update SITE_URL/Auth callbacks when requested. Do not require another account signup or repeat final approval for this already authorized release. Future substantial changes still follow the user's new scope; new costs need approval.

## Custom domain — latest update, October31,2026

User bought zongmingli.com at GoDaddy and asked to continue. Apex now attached to the same Vercel project; www and the old free alias redirect308 to apex. Keep GoDaddy NS and unrelated DNS records. Use current project-returned DNS recommendations, never a remembered universal IP. Production origin=https://zongmingli.com; Supabase Site URL=https://zongmingli.com/admin; exact callback list retains new/admin, old/admin, local/admin. New deployment dpl_5VpBrCGyTKDBmrtLj3URbnbLYRUX READY uses previous41 sanitized-file hashes with current Production env. Cloud content/source/PDF unchanged; subsequent custom-domain acceptance saved a temporary separator in revision7 and restored exact baseline content as revision8. Certificates issued for apex and www; local DNS cache initially old, so distinguish targeted TLS verification from normal resolution and actual browser checks. New-origin login requires the user; never copy cookies or ask for passwords. Resend not connected, no extra purchase/upgrade. See QA/HANDOFF for final validation.

Custom-domain final acceptance passed: user personally logged into https://zongmingli.com/admin; actual save/reload/public update verified, all original content restored as revision8, no draft left. Normal Node DNS/TLS now succeeds, www and old free/admin redirect308 to canonical host preserving path. No password/cookie access, no extra password reset, user remains logged in. Current URLs are zongmingli.com and /admin; no required work remains for this binding.


## 2026-12-05 formal source migration — latest authorization

- The formal source is now `/Users/david/Desktop/Project/zongming-li-portfolio`. The complete CS470 single-page source was copied and verified. Keep the original CS470 directory as a read-only rollback reference; its adjacent historical versions and housing project remain untouched.
- The former React tree is preserved intact at `/Users/david/Desktop/Project/zongming-li-portfolio-react-backup-20261205`; original Git history is retained here. This formal directory is now a Git repository. Do not remove the backup or rewrite that history.
- David authorized this migration, production redeployment, and a Muse Clicker project card sourced from the existing Git history. The deployment is a manual file/API upload to the existing Vercel project, not a new Git integration. Never set a Mac absolute path as the Vercel root directory.
- Production data is Supabase revision 11. Never seed, migrate, save or otherwise change live Supabase content for this task. The local fallback was imported read-only from /api/site; it includes Eagle International and Expected May 2028.
- The current live resume.pdf is preserved byte-for-byte (SHA-256 301cca319d5a39c231faf63252135754aef51aeadac66e24f47267768fb1c315). The different CS470 PDF is preserved in migration evidence and the untouched original source. Do not replace the live resume as part of source migration.
- Online /admin acceptance is limited to viewing the login page. Do not enter credentials, recover/reset a password, inspect browser cookies, or run the legacy check:cloud-live script (it attempts live negative writes/signup and assumes four experiences).
- Keep projects as code-owned public data independent of the cloud profile/experience/skills object, so adding Muse Clicker neither changes the content schema nor cloud revision. Match the existing single-page card design.
