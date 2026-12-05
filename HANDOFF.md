# 2026-12-05 正式源码迁移与 Muse Clicker 条目（已上线并验活）

- 正式源码目录：`/Users/david/Desktop/Project/zongming-li-portfolio`。从 CS470/Project/portfolio 完整复制并逐文件核对 79 个源文件；CS470 原目录保留作只读回退参考。
- 原 React 目录整目录保留在 `/Users/david/Desktop/Project/zongming-li-portfolio-react-backup-20261205`，包括依赖、构建和 `.git`；未删除。正式目录保留原 Git 历史，原 HEAD 为 c388c75c26624bd1e907a9dc18becf59f5cfd594。
- 当前线上基线：zongmingli.com 首页、/api/site、/admin 均 200；云端 revision 11，有 Eagle International、Expected May 2028。本人无需登录，管理页只核验登录表单，绝不输入凭据。
- 迁移前生产部署：dpl_FF5kvzsiwnyTiCdcKk4P4dV9TpfE。继续使用项目 prj_mKiOV4V2CLByt7WXRxCVdpYZgNBD / 团队 team_p1uAeevFFWkKS04S2xu7RPk0，保留域名、生产环境变量与认证设置。现有部署是文件/API上传；不添加 Git 自动部署，不把 Mac 路径作为 Vercel Root Directory。
- 发布清单对比发现 CS470 的本地 PDF（92,755 字节）与线上现用 PDF（90,194 字节）不同；迁移正式目录保留线上现用 PDF，逐字节比对成功，CS470 原 PDF另存证据目录/cs470-resume-before.pdf，原 CS470 源目录不改。
- 已从公开 API 的只读基线导入本地 content.js 后备快照；不会将本地静态内容写回数据库。Supabase 内容、revision、Auth、SQL、seed 与 migrations 均不做线上修改。
- 验证只运行 syntax、本地 editor/mock cloud、内存 PGlite 测试；不要运行旧 `check:cloud-live`，它包含真实注册/写入负例请求且硬编码四段经历，与本轮只读线上验收边界不符。
- 证据目录：`/Users/david/Desktop/CS470/Project/tmp/portfolio-migration-20261205`。包含基线 HTTP 响应、文件清单/哈希、迁移校验及从 c388c75 提取的 Muse Clicker 项目原始数据。
- David 已授权本轮迁移、两次部署与添加 Muse Clicker 条目。先完成迁移部署并验活，再添加项目；若生产或管理页异常则停止，不继续推进。新条目应为源码拥有的独立项目数据，适配原卡片样式，不能通过改 Supabase 内容来添加。

- 迁移发布已完成：生产部署 dpl_AAeB2N3ngTHHfGYgxGdtAN9nwJ9s（READY），从新正式目录生成41个白名单文件，只上传公开运行文件，不含环境文件/内部文档/备份。候选版本使用生产环境配置，验证首页、API、后台后才 promote。
- 正式域验活：主页/API/admin/app.js/styles.css/resume.pdf 全部200；除 JSON key 顺序比较方式外，页面、脚本、样式、PDF 逐字节匹配迁移前快照；API 完整对象一致、revision11。浏览器显示 Eagle International、Expected May 2028，首页控制台无错误，后台登录表单可见，未输入任何凭据。
- 本地迁移验证：22个JavaScript文件语法检查、3项editor测试、10项mock cloud测试、3项内存PGlite测试、静态构建全部通过。


- Muse Clicker 已上线：最终生产部署 `dpl_Ccx9LkidSh6Nv9qiR5ehMwhF71wo`（READY，Node24.x/iad1，构建约10.6秒），主站 `https://zongmingli.com/#projects`。发布42个白名单文件；3个新上传文件为 app.js、projects.js、scripts/build.mjs，其余复用迁移版本。API/lib/admin/编辑器UI/样式/原内容/PDF均未改。
- 项目数据逐字段等于原 Git 提交 c388c75 的 src/data/projects.ts。projects.js 为独立源码数据，不属于云端可编辑内容对象，/admin 不写此条目；保持数据库 schema、内容和 revision11 完全不变。
- 新增 Projects 锚点与导航，位于 Experience 与 Education 之间，复用现有 experience-card 样式。构建和三种本地服务均显式允许公开 projects.js；不扩大其他文件访问范围。
- 隔离预览使用构建产物和已保存的公开 revision11 快照，没有加载环境文件或 Supabase 客户端。实际浏览器请求GET/api/site一次，新条目保持存在；五个原区块HTML哈希完全相同，项目锚点滚动和GitHub链接通过。测试服务已停止。
- 最终正式域：首页/API/admin/app.js/projects.js/styles.css/resume.pdf全部200；API完整对象与基线一致，revision11；首页原五个区块HTML逐项哈希一致，新增Muse条目恰好1项，原技术栈/文案/链接正确，移动宽度卡片和导航可用，浏览器控制台0错误。后台仅查看登录表单，不曾输入凭据，也未做真实线上登录或保存测试。
- 新部署近15分钟 error/fatal日志扫描无匹配记录；无drain或新增持续监控。仅陈述本轮检查结果，不承诺持续监控。临时的autoAssignCustomDomains=false已恢复true；未改域名、DNS、生产环境变量、Supabase Auth或内容。
- 原CS470源79个文件最终再次核对均未变；原React整目录和原HEAD仍在备份路径；本目录保留原Git历史。迁移本地提交ad96d57；Muse条目及最终记录另存本地提交，不push。

---

# Zongming Li 网站交接 — V8 已正式发布并验收

更新：2026-10-31（America/New_York）。项目 /Users/david/Desktop/CS470/Project/portfolio。先读本文件、AGENTS.md，再读实际 content.js。云端已保存内容不自动同步到本地，大改前先导出同步。

## 授权和工作边界

用户批准实现账号密码登录、本人编辑、禁止公开注册，并指定 lzm041201@gmail.com；随后已明确批准发布到Vercel免费地址。本次生产部署已完成，随后用户自行购买GoDaddy的zongmingli.com并要求接续绑定；助手未代购，无Git推送或远程仓库创建。不要再次将本次部署写成待批准；新费用/域名购买仍须用户决定。

相邻 portfolio-v1 至 portfolio-v7 为不可变历史版本；V6 73 文件、V7 83 文件有 SHA-256 清单。工作区根不是 Git 仓库；不使用或改动相邻 atlanta-housing-trend-prediction 的已有工作。

## 真实服务当前状态

- Supabase：本人 David Li Free（ptawbzxugaotiqqysjuq），Davidzongming's Project（kvrsnwuertzueiaxyfvf，us-east-1）。公开注册、匿名登录关闭，邮箱确认开启，真实 signup_disabled 已验证。
- 管理员：lzm041201@gmail.com，UUID 389cc281-e8b6-468d-85b0-65262a4ff2e2，已确认邮箱。用户亲自创建密码并登录，未读取/存储密码。
- Supabase MCP 仍指向非本人 niccChen 组织，直接访问本人项目被拒绝。因此使用本人 Chrome Dashboard；从未修改旧组织/项目。避免继续对错误项目操作。
- Vercel：davidzongming，团队 david-8274 / team_p1uAeevFFWkKS04S2xu7RPk0；用户已完成团队工具授权。项目 zongmingli-portfolio / prj_mKiOV4V2CLByt7WXRxCVdpYZgNBD，Node 24.x；已完成生产部署与自有域名绑定，主域名zongmingli.com；用户自行在GoDaddy购买。
- 五个变量已分别配置Production和Development；Preview未接入真实后台。本机被忽略的.env.local（0600）保持localhost origin，.vercel/project.json已链接。不输出变量值。
- Auth Site URL现为https://zongmingli.com/admin；精确Redirect allow list包含自有域名/admin、旧免费/admin和http://127.0.0.1:4187/admin，刷新回读已确认。Production SITE_URL为https://zongmingli.com，不带/admin。
- SQL Editor 已执行全部三项 migrations；不自动写 CLI migration history。细节见 ADMIN-SETUP.md，不重跑现有基线。新环境按名称排序应用全部迁移。

## 自有域名绑定 — 最新状态（2026-10-31）

- 主站https://zongmingli.com/，后台https://zongmingli.com/admin。用户本人购买，GoDaddy仍为注册商/权威DNS，NS为ns31/ns32.domaincontrol.com；没有转移注册商/更换NS。
- Vercel已附加根域与www；根域生产，www和旧免费zongmingli-portfolio.vercel.app均308跳转根域，保留路径。没有放开预览保护或应用后台权限。
- 根域默认Parked A记录改为216.198.79.1，另加64.29.17.1；www CNAME由根域改为226a37b54ead6b4c.vercel-dns-017.com。以上均为Vercel当次返回的rank1推荐，未来不可默认当通用常量。原_domainconnect、_dmarc、NS/SOA保持。修改前DNS记录已保存godaddy-dns-before.txt。
- 新生产部署dpl_5VpBrCGyTKDBmrtLj3URbnbLYRUX，READY（生成URL zongmingli-portfolio-pz16zszmf-david-8274.vercel.app），复用之前41个白名单文件SHA，forceNew读取最新项目Production配置。SITE_URL唯一改为https://zongmingli.com；开发环境未改。没有改源码正文或PDF、写数据库迁移或重跑seed。
- Vercel两个域名DNS配置misconfigured=false；根域与www证书分别已签发、autoRenew=true。Cloudflare/Google公开解析器已读到新记录，本机上游曾缓存旧停放IP（剩余123秒）。curl默认SSL错误来自旧停放地址，未忽略证书检查/未绕过浏览器安全警告；curl --resolve指向新推荐IP并保留完整TLS校验后主页200、www308。
- 新域名定向HTTPS验收：公开主页/admin/API/阅读页/PDF200，未登录session/history/保存401、跨站保存403、私有env/lib404；内容与切换前快照完全相同，revision6，PDF逐字节一致。证据custom-domain-http-checks.json（明确dnsOverride）及custom-domain-content-before.json。
- Supabase主Site URL和精确新域/admin已保存并刷新回读，旧免费/admin与本机/admin保留。Resend仍未接入，无新增费用/邮件服务改动。
- 正常Chrome已成功打开https://zongmingli.com，无证书绕过，页面显示正确。正常访问www的/assets/resume.html跳转根域同路径，实际PDF渲染1页；主页/PDF控制台错误为空。截图custom-domain-home.png、custom-domain-resume.png。用户随后亲自登录新域/admin，真实UI保存临时分隔符得revision7，后台刷新及公开页读取均保留更新；恢复原始日期再次保存得revision8。最终公开API全内容deepEqual与本轮基线一致，原文恢复，无未保存草稿。后续普通Node DNS/TLS访问也已通过；www与旧/admin均308到正确主域路径。证据custom-domain-save-verified.json、custom-domain-editor-verified.png。保留用户登录，不额外退出。

## 本轮真实验收与已修复问题

真实 UI 暂改首段经历日期分隔符→保存 revision 2→刷新保留→改回 revision 3→从历史恢复版本 1 得 revision 4。全部云端公开内容已与本地内容（除内部 reviewNotes）deepEqual，原文恢复，无当前测试稿。历史中测试版本作为备份保留。

真实旧窗口冲突测试发现原 SQLSTATE 40001 在 PostgREST 中触发重试/503。新增 20261031021851_portfolio_revision_conflicts.sql 改用 PT409，服务端返回409；真实重测正确提示且草稿保留。不要恢复40001作为业务冲突码。

退出后刷新重回登录。匿名公开读取通过，历史/私有表/保存拒绝，公开注册返回 signup_disabled。修复后共16项自动测试、语法检查、构建通过。平台事件函数权限另已收紧，新增20261031022726迁移与数据库断言，3项数据库测试再通过。

用户请求找回密码后 Supabase /recover 返回200，日志 mail.send 收件人正确（2026-10-31T02:22:54Z），用户先回复“暂时没收到”，随后提供邮件截图确认已收到，只是通知延迟。**用户随后回复“都ok了”，确认其本人已完成重设密码及新密码登录。** 邮件送达有截图，改密与重新登录为用户本人确认，助手未读取密码。默认SMTP未改，无自定义邮件服务；本次通过不等于保证以后每封邮件及时送达。密码修改仍须由用户亲自完成。

安全检查：Health 0错误/0警告；Security 初始0错误、3警告。平台 public.rls_auto_enable() EXECUTE已从PUBLIC/anon/authenticated撤销并回读false/false；重新运行后0错误、1警告、3条信息。剩余泄露密码检测为Free套餐未启用的付费功能，不升级。3条RLS无policy信息是私有表刻意默认拒绝，不添加放行policy来消除提示。

真实截图：../tmp/portfolio-v8-qa/live-editor-verified.png；live-recovery-result.png。此前 editor-preview.png 是隔离内存测试，不冒充真实账号截图。详情 QA.md。

## 正式发布与线上验收

- 网站 https://zongmingli-portfolio.vercel.app/ ，后台 /admin。用户已在正式页亲自登录，能看到编辑控件。
- 生产部署dpl_4yzHCqWDRGJvgCG6njKvLxVY2g9r，READY，2026-10-30纽约时间，iad1/Node24.x。生成部署URL为zongmingli-portfolio-5oo513gd6-david-8274.vercel.app；日常使用稳定生产域名。CLI构建约3秒，创建至READY约10秒。没有Git提交，使用文件SHA清单。
- 原生Vercel工具上传41个白名单文件，约3.97MB；没有上传env、备份、交接文档、SQL、测试、node_modules。自动审批曾拒绝含reviewNotes的原始content.js；改为已去除备注的dist/content.js并核查后上传。其余本地源码和PDF未改。清单在../tmp/portfolio-v8-qa/deployment-manifest.json。
- 平台ssoProtection改为prod_deployment_urls_and_all_previews（Standard Protection），生产免费域名公开，预览/生成部署URL保留保护；未关闭应用管理员身份验证。项目源码设为私有。
- 无凭据HTTPS检查：主页、/admin、/api/site和简历200；管理session/history/保存401；跨站写入403；.env.local与lib源码404；旧路径返回兼容页面。PDF与批准文件逐字节一致。
- 浏览器实际PDF.js渲染1页，页面与PDF未见控制台错误。正式UI保存临时日期分隔符为revision5，刷新持久且公开页面读取更新；恢复历史版本4得到revision6，独立API全内容deepEqual与原文一致。本地content.js和PDF仍与V7一致。保留用户登录状态，不额外登出。
- 最近1小时运行错误扫描无错误；无外接drain/持续监控，不宣称已配置持续告警。云端构建出现平台npm cache-dir配置弃用警告，未影响构建。
- 证据：production-http-checks.json、production-save-restore.json、production-home.png、production-resume.png（均在../tmp/portfolio-v8-qa）。本机恢复邮件及改密已由用户确认；正式HTTPS回调配置已核实，未在生产额外发送邮件/再次改密。

## 本地运行与保存

Node.js 24.x，依赖已安装；新机器 npm ci。启动前检查端口，避免重复进程。

```sh
cd /Users/david/Desktop/CS470/Project/portfolio
npm run dev           # 4173 只读本地预览
npm run edit          # 4186 原本地可视化编辑
npm run dev:cloud     # 4187，真实Supabase，本地API；/admin登录
npm run check
npm run test:editor
npm run test:cloud
npm run test:database
npm run check:cloud-live
npm run build         # 只构建，不发布
```

4187 本轮启动并连接真实Supabase，统一exec会话61750；结束文档工作不关闭。4186 用户原服务保持不动，不保证下次会话进程仍在线。Finder“打开本地编辑器.command”启动4186，不是云端管理页。

本地4186：UI草稿→保存API→校验token/Origin/revision→.editor-backups备份→原子替换content.js；无本人身份认证，仅loopback限制。

云端模式：/admin→服务端Supabase登录→HttpOnly/SameSite=Lax cookie（HTTPS Secure且__Host-）→每次校验真实UUID+已确认邮箱→数据库再校验→版本冲突检查和备份→写入。只用publishable key与用户JWT，无service-role。日常token不交给浏览器JS或localStorage。邮件恢复片段token从URL移除后交换为cookie。

public受限invoker RPC调用私有helper；portfolio_private表RLS、禁止普通直接读写。历史保留50旧版本，恢复备份当前内容并产生新revision。线上保存不用重新部署，但不改本地源码。大改前先后台导出最新已保存JSON，再npm run content:import -- /absolute/path/export.json，导入会校验与备份。seed不覆盖现有内容。

公共读取失败显示构建时快照，可能落后最后在线保存，不能保证最新离线备份。编辑读取失败则不编辑旧快照。文字编辑不改PDF或布局。

## 内容和设计保持

- 姓名Zongming Li，标识zongmingli；Emory CS and Applied Mathematics，Expected May 2027，GPA3.7/4.0。Georgia Tech未确认，不加入。
- Email lzm041201@gmail.com；GitHub https://github.com/Davidzongming；LinkedIn https://www.linkedin.com/in/zongming-li-a2b382316/。
- 保留10月28日批准的resume.pdf，稳定/resume.pdf。按钮View Resume，经/assets/resume.html用PDF.js读真实PDF，不复制文字造假简历。
- 一页Home→Experience→Education→Technical skills→Contact & resume，固定导航、锚点和当前区域提示。姓名最大、简介一次；Experience/Education为卡片外大标题，直接显示全部经历。
- 无Currently、Areas I work in、重复About、经历筛选、Demonstrated Skills、Case Study。卡片公司/日期/职位/短概述/成果/Tools。
- Belong独立绿色状态框删除，不恢复；保留development site测试事实，不声称投产或Training已交付，不编造指标、内部细节。
- 浅色、深灰、少量淡蓝绿，不加渐变/发光/装饰网络或广告口号；直接显示联系方式。旧/work、/about、/work/belong-careers兼容跳对应锚点。
- 正文content.js和PDF仍与V7相同；继续前以磁盘和最新云端实际内容为准，不能回写旧摘要覆盖用户修改。

## 文件与部署边界

content.js为本地数据；app.js/styles.css展示；editor.js/editor.css共用UI；admin.html/js/css登录恢复；api/site.js、api/manage.js、lib/cloud-api.js服务端认证和数据；lib/content-validation.js共用校验；scripts/editor-*本地文件保存；scripts/cloud-server.mjs真实云端本地预览；supabase/migrations全部数据库变更；ADMIN-SETUP.md部署清单。

V8 dist包含后台静态资源，公开页不加载编辑器；不含env、备份、SQL、测试或后端源码，去除reviewNotes。Vercel单独打包api/lib。只上传dist到纯静态空间不能登录保存。

## 接续工作

域名绑定配置、证书、回调与新生产部署已完成，正常Chrome主站及www跳转/PDF显示通过；新域后台真实登录/保存/刷新/公开更新也通过。临时测试已恢复，最终revision8与验收前revision6内容完全相同；原免费地址与www转到根域。域名注册和续费由用户在GoDaddy账户管理，不擅自采购附加服务或升级。

新域名Cookie与旧域分开，用户已亲自在新域登录并完成验收；以后其他浏览器首次访问/admin仍需本人登录。不要读取或迁移浏览器Cookie来省去登录。需要用户输入密码时保留真实页面，不要求其向聊天发送密码或邮件token。

Resend已由用户经Google注册但未接入；默认Supabase邮件曾送达，用户亲自确认改密/新密码登录。本次已更新精确回调，新域下是否重复恢复测试按实际记录，不伪称已测。日常文字小改保存写Supabase，访客刷新可见；大改/PDF替换要构建部署，先导出最新保存内容同步本地。V1–V7和相邻项目不动。
