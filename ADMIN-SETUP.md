# 在线管理配置与部署验收

更新：2026-10-30（America/New_York）。真实Supabase与Vercel生产部署已完成；用户已批准免费域名公开发布。现主站https://zongmingli.com/，后台/admin；域名由用户自行在GoDaddy购买，助手未代购或升级套餐。

## 当前账号与项目

| 服务 | 已核实配置 |
| --- | --- |
| Supabase | David Li（Free），组织 ptawbzxugaotiqqysjuq |
| 数据库项目 | Davidzongming's Project，kvrsnwuertzueiaxyfvf，us-east-1 |
| 管理员 | lzm041201@gmail.com，389cc281-e8b6-468d-85b0-65262a4ff2e2，邮箱已确认 |
| Vercel | davidzongming，本人邮箱；David 团队 david-8274 |
| 团队 ID | team_p1uAeevFFWkKS04S2xu7RPk0 |
| Vercel 项目 | zongmingli-portfolio，prj_mKiOV4V2CLByt7WXRxCVdpYZgNBD，Node 24.x |

Supabase 插件仍错误授权到 niccChen's Org，对本人项目返回拒绝访问；未修改该旧组织/项目。当前通过本人已登录的 Chrome Dashboard 配置。Vercel 插件已获得用户团队授权。网页切换组织不等于插件授权切换。

## 已完成配置与实际验收

- 关闭公开注册和匿名登录，开启邮箱确认，仅启用邮箱密码。重新加载已验证；真实 signup 接口返回 signup_disabled，未创建测试账号。
- 用户本人创建密码并登录，密码未读取或记录。管理权限绑定已确认 UUID + 邮箱；服务端每次管理操作和数据库分别检查。
- 初始 SQL + 非覆盖 seed 事务初始化为 revision 1。真实 UI 临时改日期→保存 revision 2→刷新保留→改回 revision 3→恢复历史版本 1 得 revision 4。当前云端全部公开内容已和本地内容做 deepEqual，原文恢复，无当前测试内容。
- 真实旧窗口保存得到冲突提示，保留草稿；退出后刷新重新要求密码。
- 真实匿名公开读取成功；历史、私有表读取和保存拒绝。非管理员、伪造会话、Cookie 属性与刷新另有隔离测试，不冒充创建第二个真实账号的验收。
- 五个环境变量已配置在本机 .env.local（0600、忽略）和 Vercel Development。Production也已分别配置五个键；Preview未连接真实后台。
- Supabase Auth Site URL为https://zongmingli.com/admin；精确Redirect allow list含自有域名/admin、旧免费/admin和http://127.0.0.1:4187/admin，刷新回读已确认。

## 迁移记录与新环境初始化

当前项目已通过 SQL Editor 应用以下全部源码迁移；手动执行不自动写入 Supabase CLI migration history。不要对现有项目重跑基线建表 SQL。

1. supabase/migrations/202610300001_portfolio.sql：私有表、受限 RPC、原子版本操作。
2. supabase/migrations/20261031021851_portfolio_revision_conflicts.sql：将正常版本冲突改为 PT409，避免真实 PostgREST 重试 SQLSTATE 40001 导致超时。API 映射为 HTTP 409；已真实重测。
3. supabase/migrations/20261031022726_restrict_platform_event_trigger.sql：若平台预装 public.rls_auto_enable()，撤销 PUBLIC/anon/authenticated 的 EXECUTE；不删除触发器、不改变 owner。真实权限回读为 false/false。

全新空项目先核实表和归属，再按文件名排序应用全部 migrations。创建、确认管理员后运行 npm run cloud:seed，仅生成 supabase/seed.sql，再执行。seed 使用 ON CONFLICT DO NOTHING，不覆盖已保存内容。portfolio_private 不加入 Data API exposed schemas；私有表 RLS 无普通访问 policy 是刻意的默认拒绝，只能通过经过校验的 RPC 操作。

## 邮件恢复已由用户确认通过

用户选择先完成邮件恢复再考虑部署，没有域名。随后已确认原Supabase邮件收到，并用Google登录注册Resend；尚未连接Resend或保存SMTP。用户已亲自确认默认邮件重设及新密码登录通过，无需为了本次测试先接入Resend。正式Resend SMTP需要自有域名验证；其resend.dev测试域仅可发往Resend账号邮箱，只用于链路测试，不等同于正式配置。不得擅自买域名或升级套餐。

用户在真实页面点击忘记密码，Supabase /recover 返回 200；Auth 日志记录 2026-10-31T02:22:54Z 的 mail.send，收件人正确、type=recovery。用户最初回复未收到，后续以截图确认已经收到、只是通知延迟。收件有截图；随后用户回复“都ok了”，确认亲自通过邮件重设密码并用新密码重新登录。助手未点击其邮件链接、未读取或输入新密码。

目前没有自定义 SMTP。默认服务仅供测试，存在收件人和频率限制，无投递保证；参考 [Supabase SMTP 文档](https://supabase.com/docs/guides/auth/auth-smtp)。本次实际收信→回调→用户改密→新密码登录已由用户确认通过。正式发信仍建议配置自己的邮件服务；本次成功不保证默认服务长期及时投递。需要第三方账号/域名验证或费用时先说明，不擅自注册、购买或升级。密码输入、确认和提交由用户本人完成。

正常密码登录和内容保存已验证，邮件恢复也由用户确认通过。Resend 仅注册，尚未接入；不因账号已注册就更改当前 SMTP。

## 环境变量

| 变量 | 设置 |
| --- | --- |
| SUPABASE_URL | https://kvrsnwuertzueiaxyfvf.supabase.co |
| SUPABASE_PUBLISHABLE_KEY | 本人项目 publishable key，不是 secret/service-role |
| SUPABASE_ADMIN_USER_ID | 上述管理员 UUID |
| SUPABASE_ADMIN_EMAIL | lzm041201@gmail.com |
| SITE_URL | 精确 origin，不带路径；本地 http://127.0.0.1:4187，正式使用实际 HTTPS origin |

不需要 service-role key。密码、Cookie、邮件 token 和环境文件不得放入公开脚本、Git、日志或截图。修改本地配置后只重启自己启动的 4187，避免重复占端口；不关闭用户的 4186 服务。

## 本次发布完成状态

用户已批准免费域名公开发布。生产部署dpl_4yzHCqWDRGJvgCG6njKvLxVY2g9r READY，Node24.x/iad1。41个白名单文件通过原生Vercel工具上传，npm ci与npm run build成功；api/lib已打包为真实服务端函数，不是仅静态dist。content.js部署内容取自已剥离reviewNotes的构建产物，本机原文件不改。

Production SITE_URL现为https://zongmingli.com（自有域名切换后通过新部署生效）。平台Standard Protection使生产域名公开且保留预览保护。未创建GitHub仓库或推送；用户随后自行在GoDaddy购买并绑定了自有域名，详见最新记录。

已实际验证：无凭据公开HTTPS访问、真实云端内容读取、管理员本人登录、UI保存与刷新、访客读取更新、历史恢复、简历实际渲染、私有文件不可访问、未登录/跨站保存拒绝。正式测试由revision4→5→恢复4成6；最终全部内容与原文相同。实际Cookie属性由HTTPS代码配置及隔离测试覆盖，未读取用户Cookie或密码。运行错误扫描无错误，无外接drain/持续告警。

本机邮件重设及新密码登录已由用户确认，正式回调地址已配置并回读；没有在生产重复改密。以后绑定自有域名时，同步更新生产SITE_URL、Auth Site URL与精确Redirect allow list，重新检查HTTPS/登录/恢复链接。域名及Resend均按用户后续决定，不擅自购买或接入。

## 运维边界

线上内容保存到 Supabase，不自动写回本地或触发部署。大改前后台导出最新已保存内容，用 npm run content:import -- /absolute/path/export.json 导入并备份本地文件，再修改源码。历史保留 50 个旧版本，恢复也备份当前版本；导出另存不等同于全库备份。

免费 Supabase 可能低活跃暂停；公开页面读取失败时保留构建快照，可能落后于最近在线保存。编辑器在读取失败时阻止编辑旧快照。PDF 仍独立替换 resume.pdf，不支持在线 PDF 上传或改布局。

## 自有域名最新记录（2026-10-31）

用户已注册zongmingli.com。GoDaddy DNS按Vercel实时建议配置根A216.198.79.1和64.29.17.1、www CNAME226a37b54ead6b4c.vercel-dns-017.com；不改NS/MX/TXT等无关记录。根与www证书已签发自动续期；www和旧免费域308转根域。生产部署dpl_5VpBrCGyTKDBmrtLj3URbnbLYRUX READY复用41个安全文件，生产origin与Auth主地址切换自有域名，开发origin不变。绑定初始revision6；新域UI保存验收后已完整恢复原文为revision8。

初次本机DNS缓存尚有旧停放记录，已通过权威DNS/公开解析器与保留TLS的定向IP检查区分；后续普通DNS/TLS访问、正常Chrome显示、www/PDF跳转均已通过。用户亲自登录新域，保存临时分隔符、刷新与公开更新通过；恢复后全内容deepEqual与本轮基线一致，revision8。截图custom-domain-editor-verified.png，证据custom-domain-save-verified.json。不要迁移Cookie或请求密码。
