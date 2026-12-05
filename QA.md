# V8 review — October 30, 2026

## Current verification and limits

- V7 preserved in sibling `portfolio-v7/`; all 83 hashes match. V6's 73 original file hashes also still match.
- `content.js` and `resume.pdf` are byte-identical to V7. No source content was changed during browser tests.
- Syntax checks and `npm run build` pass. V8 intentionally includes the authenticated editor UI assets in dist, while excluding secrets, backups, SQL, tests and server source. Public initial content excludes internal reviewNotes. Vercel separately packages api/lib.
- `test:editor`: 3 isolated tests pass, including source persistence, backup equality, conflict and origin/token checks.
- `test:cloud`: 10 isolated handler tests pass, including pinned confirmed administrator, wrong/missing sessions, HttpOnly/Secure cookies, refresh, request origin/size validation, content checks, backup/restore, recovery identity, logout and cloud failure. The Supabase adapter is simulated; this is not real hosted authentication validation.
- `test:database`: 3 PGlite PostgreSQL tests pass. All migration SQL files execute in filename order; anonymous and non-owner roles cannot read private tables/history or write; save creates backup, stale saves fail, restore creates a new revision, history sorts numerically, malformed content and banned admin are rejected. This models Supabase auth role/uid semantics in a local ephemeral database.
- Initial sandbox execution denied loopback listening; the same tests passed with local networking permitted. This was an environment restriction, not an application test assertion failure.

## Browser checks with disposable memory data

- Application login shell displays the selected administrator email and fails closed when cloud configuration is absent.
- A separate loopback test fixture used dummy sessions and in-memory content. No real cloud data or password was used.
- Wrong password remained on login. Dummy admin login loaded the shared editor UI.
- Edited the first date, saved, refreshed, and read the new value back from the fixture API.
- History restore returned the original date and produced success feedback.
- A second, stale window could not overwrite a newer saved date; the UI preserved its draft and showed the 409 conflict message.
- Native confirm initially blocked the in-app automation surface. Restore/logout confirmations were changed to native HTML dialogs; the restore confirmation and successful restoration were verified in Chrome.
- Editing page widths 320, 390, 768, 1440: document scrollWidth equals viewport width; toolbar fits within the viewport. Temporary viewport override reset afterward.
- Screenshots: `../tmp/portfolio-v8-qa/editor-preview.png` (fixture only) and `login-preview.png` (actual unconfigured cloud-mode local preview).
- Actual local cloud preview served the production CSP: the real PDF.js reader rendered one page successfully, with no PDF console warnings/errors. Dummy logout returned to the login form.
- The browser download-event wait timed out, but the downloaded JSON was subsequently located on disk and verified to contain the expected format, unsavedDraft=true and exact stale draft date. Draft export was successful.

## Real Supabase acceptance — October 30, 2026

- Own organization David Li (Free), project kvrsnwuertzueiaxyfvf inspected and initialized; wrong niccChen organization never modified. Native Supabase tools remain incorrectly scoped, so the own Dashboard was used.
- Public signup and anonymous login disabled, email confirmation enabled and checked after reload. Publishable-key smoke reads the four public experiences without reviewNotes; anonymous history/private-table/save rejected. Direct signup returned signup_disabled; no test user created.
- The user personally created the confirmed administrator and entered the password at http://127.0.0.1:4187/admin. Real password login loaded editing controls. Password never read or recorded.
- Real UI changed the first date's dash only, saved revision 2, reloaded and saw persisted change. Restored original date in revision 3. Another window retained revision 2.
- Real PostgREST exposed an issue missed by PGlite: SQLSTATE 40001 for business conflicts caused retries and 503 instead of immediate 409. Applied 20261031021851_portfolio_revision_conflicts.sql using PT409 and updated API error mapping/tests. Verified no active save queries remained, then retested the stale window: correct Chinese conflict message and draft preserved. The test window was undone and closed.
- Restored original history version 1 through the actual UI; current content was backed up and revision advanced to 4. Reload retained the original date. Independent publishable-key read deepEqual checked all active cloud content against local content with reviewNotes excluded: PASS. Test history is retained as backups; no test copy remains active.
- Real logout then reload removed editing controls and returned the login form. Auth logs show logout 204.
- Supabase Site URL and precise redirect allow list set to http://127.0.0.1:4187/admin and verified after reload.
- Real recovery request returned 200. Auth log at 2026-10-31T02:22:54Z records mail.send to the correct administrator, type=recovery, using default noreply@mail.app.supabase.io. The user initially reported no mail, then supplied an inbox screenshot confirming receipt (notification was delayed). Delivery is confirmed by the inbox screenshot. The user subsequently replied that the requested reset and new-password login both worked. Marked PASS based on user verification, not an agent reading or entering credentials. The agent did not open the recovery link or change the password. Custom SMTP is not configured; Resend was registered by the user via Google but is not connected.
- At provisioning stage Vercel own team was authorized, project linked, Node24.x and five Development variable names/targets verified. This preceded the production release recorded below.
- After PT409 repair: syntax check (22 JS files), all 16 tests (3 local editor + 10 cloud handler + 3 database) and build PASS. Most negative identity/session cases remain isolated tests, not a second real hosted user test.
- Security Advisor initially reported 0 errors, 3 warnings, 3 information findings; Health reported 0 errors/warnings/suggestions. Inspected the preinstalled postgres-owned event-trigger function public.rls_auto_enable(). Applied 20261031022726_restrict_platform_event_trigger.sql to revoke PUBLIC/anon/authenticated EXECUTE only; verified both role privileges false. Added database test assertions, all 3 database tests PASS again. Rerun Security Advisor: 0 errors, 1 warning, 3 information findings. Remaining warning is leaked-password protection (Pro feature, no upgrade); information is the three intentionally deny-all private tables with RLS and no ordinary policies. Do not add permissive policies just to hide these findings.
- Real screenshots under ../tmp/portfolio-v8-qa/: live-editor-verified.png after restoration; live-recovery-result.png for accepted recovery request. Earlier editor-preview.png is a disposable fixture, not actual account proof.

## Production release — October 30, 2026 (New York)

- User explicitly approved publishing to the free Vercel address. Production READY: dpl_4yzHCqWDRGJvgCG6njKvLxVY2g9r; stable https://zongmingli-portfolio.vercel.app/; Node24.x/iad1. No Git commit/repository/push or purchase. Build output completed in about3s; create-to-ready about10s.
- Native tool uploaded41 allowlisted files. Auto-review rejected raw content.js because of internal reviewNotes; replaced only the deployment content with already-sanitized dist/content.js, confirmed notes absent, recomputed SHA and uploaded. Local source unchanged. Manifest ../tmp/portfolio-v8-qa/deployment-manifest.json. No env/backups/handoff docs/SQL/tests/node_modules uploaded.
- Five Production keys set separately from Development; Preview does not use the real backend. SITE_URL is the stable production HTTPS origin. Supabase Site URL uses its /admin; exact callback list contains production/admin and local4187/admin, verified after reload.
- Platform Standard Protection keeps production alias public and previews/deployment URLs protected; application admin authorization remains enabled. No credentials used for public HTTP acceptance checks.
- HTTPS /, /admin, /api/site, PDF reader, PDF and legacy routes return200; anonymous session/history/save401, foreign-origin save403; .env.local and lib source404. Published content excludes reviewNotes, real cloud revision4 read before save testing; served PDF byte-identical to approved resume. Record: production-http-checks.json.
- User personally logged into hosted /admin with the new password. In their clean editor, changed only the first date separator, saved as revision5, reloaded and saw persisted date. Refreshed public page showed same updated date, proving hosted UI→VercelAPI→Supabase→visitor flow. Restored history version4 in the actual UI to create revision6, then independent production API deepEqual verified all original content restored. Local content/PDF still byte-identical to V7. Record: production-save-restore.json. User's session left logged in.
- Actual Chrome hosted PDF.js rendered1 page; public page/PDF console error scans empty. Screenshots production-home.png, production-resume.png and production-login.png. Previous viewport tests cover unchanged responsive layout; no new physical device/cross-browser claim.
- Runtime error scans for last1h clean; no external drain or continuous alerting configured. Build emitted platform npm cache-dir deprecation warnings; successful build and API execution unaffected.

## Custom domain configuration — October31,2026

- User purchased zongmingli.com at GoDaddy. Own-account Dashboard confirms the registered domain and DNS management. No agent purchase/registrar transfer or nameserver change.
- Attached apex and www to same project. Used actual Vercel recommendedIPv4 rank1 (216.198.79.1,64.29.17.1) and recommendedCNAME rank1 (226a37b54ead6b4c.vercel-dns-017.com). Replaced default Parked root A, added second A, changed www CNAME. NS/SOA/_domainconnect/_dmarc preserved; before snapshot godaddy-dns-before.txt. Authoritative lookup confirms writes; public Cloudflare/Google resolvers read new data. Both Vercel configs misconfigured=false.
- Certificates issued for apex and www, autoRenew=true. Local recursive resolver initially cached old parked A records (remaining TTL123), causing standard TLS unrecognized-name errors. No TLS verification was disabled. curl --resolve to recommended Vercel IP passes normal certificate verification and serves apex200/www308. Do not equate this with global cache completion.
- Production SITE_URL changed to https://zongmingli.com and verified from env metadata. Fresh file-based production deployment dpl_5VpBrCGyTKDBmrtLj3URbnbLYRUX READY uses previous reviewed41 hashes, no source/content/PDF changes; new env applied. Old free domain set308 redirect to apex through Dashboard and read back through native project-domain tool.
- Supabase Site URL changed to https://zongmingli.com/admin; exact redirect list adds that URL, retains old free/admin and loopback/admin. Reload confirms all3. No SMTP/auth-user changes.
- Targeted new-domain HTTPS tests pass: homepage/admin/API/resume-reader/PDF200; anonymous session/history/save401; foreign-origin save403; env/lib404. Public payload deepEqual with pre-domain snapshot, revision6. PDF byte-identical. Evidence custom-domain-http-checks.json marks DNS override; custom-domain-content-before.json records baseline. Runtime error scan clean.
- Normal Chrome navigation to https://zongmingli.com/ succeeds without DNS override or certificate bypass. Normal navigation to https://www.zongmingli.com/assets/resume.html redirects to canonical host preserving the path; PDF.js renders1page. Public/PDF console errors empty. Screenshots custom-domain-home.png/custom-domain-resume.png. The earlier CLI default resolver still cached parked IPs; browser success does not assert simultaneous global propagation. User subsequently personally logged into the new-origin /admin. Clean editor had Save disabled; recorded public baseline revision6. Saved only a temporary first-date separator change as revision7; reloaded admin retained it and normal public page showed the updated date. Saved original date back, reloaded both, and independent normal-DNS/TLS API deepEqual verified all content restored as revision8. Save disabled, no draft remained. Normal Node DNS/TLS now succeeds; www root and old free /admin both308 with correct canonical path. New editor console and last1h runtime error scans empty. Evidence custom-domain-save-baseline.json/custom-domain-save-verified.json and custom-domain-editor-verified.png. User session left logged in; no password/token read.

## Remaining limits

- Default SMTP delivered the test mail and local reset/re-login passed (user-verified); timely ongoing delivery is not guaranteed. Production HTTPS callback configuration was verified, without another email/password change.
- Custom domain is configured as recorded above. Custom SMTP/Resend remain unconfigured; no email-service purchase/upgrade authorized. A future domain change requires updating origin/callbacks.
- Physical-device/cross-browser testing and persistent monitoring are not covered by the checks above.

---

The following V7 record is historical. Its statements about build exclusion, runtime requirements and lack of account-login code describe V7, not the current V8 implementation.

# V7 local editor review — October 29, 2026

## Content and preservation

- Preserved the entire V6 folder before changes; all 73 files verified with v6-snapshot.sha256.json afterward.
- Removed the standalone green Careers badge and its unused status field/styles. The first achievement still states that Careers screens were tested on the development site.
- Centralized the already-visible headline and introduction into content.js so they can be edited through the UI.
- Verified all original dates, experience copy, skills, education, and contact information are unchanged after UI testing, apart from the requested badge removal and content centralization.

## Real UI checks

- Enter edit mode: 78 accessible text fields become editable; clean browsing mode has none.
- Changed the first internship's date separator, saved, and reloaded: the new value persisted from disk. Restored the original exact date through the same UI and saved it again.
- Deleted an achievement in a draft: count changed from 5 to 4. Undo restored all 5 without writing the deletion.
- Added a temporary draft achievement: count changed to 6. Undo removed it; no test entry was saved. Added a draft experience at the top: count changed to 5 and focus moved to its company field; Undo restored all 4 original roles.
- Changed location in the link/contact dialog, applied to preview, then undid it. The original location was restored.
- Leaving clean edit mode restores the normal website with no contenteditable attributes or green badge.
- Checked browsing and editing at 320, 390, 768, and 1440 CSS pixels: no horizontal page overflow; the toolbar stays within the viewport. Its measured height supplies bottom space for content.
- Inspected editor screenshots. No browser JavaScript errors or warnings observed during the successful UI flows.

## Backend integration checks

`npm run test:editor` passes three isolated tests in temporary folders:

1. Save persists new dates/list data, reload reads it, and the backup matches the previous file byte for byte.
2. Stale revisions, invalid URL protocols, and duplicate experience IDs do not overwrite the saved source.
3. Foreign origins, invalid session credentials, a non-loopback Host header, and access to private/missing files are rejected.

Host-header testing uses Node's HTTP client because fetch normalizes/overrides that header. No real profile data is changed by these tests.

## Build and local operation

- Syntax checks and static build pass. The Finder launcher's zsh syntax was checked; its open-browser action was not run during QA.
- Static build excludes editor UI files, server scripts, and backup folders. Ordinary preview on 4173 has no writer API; its localhost-only footer links to the editor service.
- Verified that the normal localhost footer opens the editor service. The editor service is running on loopback port 4186 as the delivered local tool. The pre-existing 4173 preview was not stopped.
- The PDF resume remains unchanged. Editing website text does not rewrite the PDF.
- No publishing, deployment, or Git push. This is local editing, not remote account-based authorization.

Responsive viewport checks do not replace physical-device or cross-browser testing.



## 2026-12-05 正式源码迁移与 Muse Clicker 发布验收

- 正式源码 `/Users/david/Desktop/Project/zongming-li-portfolio`；React 整目录备份在同级 `zongming-li-portfolio-react-backup-20261205`。原 CS470 源 79 文件最终 SHA-256 全部未变。
- 生产原基线 `dpl_FF5kvzsiwnyTiCdcKk4P4dV9TpfE` → 迁移 `dpl_AAeB2N3ngTHHfGYgxGdtAN9nwJ9s` → Muse条目 `dpl_Ccx9LkidSh6Nv9qiR5ehMwhF71wo`。均使用原 Vercel 项目与生产配置，候选版检查后 promote；不删除前一部署，不改DNS，不push。
- 迁移前/后首页、API、管理页及样式/PDF校验通过。最终云端API完整对象、revision11、Eagle International、Expected May2028不变；五个原页面区块HTML哈希一致，新增Muse条目一项。
- 项目条目、描述、技术栈、GitHub URL逐字段等于原Git c388c75项目数据。构建模块实际200，桌面和移动宽度浏览器显示正常，Projects导航锚点生效，控制台无错误。
- 本地：23文件语法检查；editor 3/3、mock cloud 10/10、内存PGlite 3/3（迁移阶段，后续无DB代码改动）；构建通过。隔离只读预览中快照API读取1次，原内容重渲染后Muse仍在；测试服务已关闭。
- 线上只读：admin仅验登录页，未输入凭据；没有写Supabase内容、跑线上seed/migrations/恢复、触发signup或负例写入。没有运行旧check:cloud-live。
- 最终线上GET：首页、/api/site、/admin、/app.js、/projects.js、/styles.css、/resume.pdf全部200；后备快照是revision11，PDF保留线上现用字节。新部署近15分钟error/fatal扫描无匹配记录，无drain；未配置新的持续监控。
- 完整证据：`/Users/david/Desktop/CS470/Project/tmp/portfolio-migration-20261205`；重点baseline.json、migration-copy-verified.json、resume-preservation.json、migration-live-checks.json、migration-browser-checks.json、muse-local-checks.json、muse-candidate-checks.json、final-live-checks.json、final-verification-summary.json。
