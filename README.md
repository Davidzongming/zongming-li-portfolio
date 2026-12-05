> Muse Clicker 已上线于 [Projects](https://zongmingli.com/#projects)。项目条目由 `projects.js` 管理，复用现有单页卡片；与 Supabase 的 profile/experience/skills 内容分开，不改变 /admin 的云端编辑或 revision。

> 正式源码已于 2026-12-05 迁入 `/Users/david/Desktop/Project/zongming-li-portfolio`。使用本目录开发与构建；原 CS470 目录仅作回退参考。Vercel 继续沿用现有项目和域名，以文件/API方式从本目录发布。云端内容不写回或重置；当前本地后备快照来自 revision 11。迁移细节、原 React 备份和发布边界见 HANDOFF.md。

# Zongming Li — portfolio V8

单页网站 + 本地可视化编辑器 + 已接入真实 Supabase 的账号管理模块。真实账号已验证登录、保存、刷新、冲突保护、历史恢复与退出；用户已亲自确认找回密码邮件、重设密码与新密码登录均通过。

**已获用户批准并正式发布。**

- 网站：https://zongmingli.com/
- 后台：https://zongmingli.com/admin

用户登录后保存文字内容，公开页面刷新即可读取更新，无需重新部署。自有域名已在GoDaddy注册并绑定；www和原Vercel免费地址308跳转到主域名。正文和 PDF 保持原样，未创建 Git 仓库或推送。接手先读 `HANDOFF.md`，云端配置与验收见 `ADMIN-SETUP.md` / `QA.md`。

## 本机日常浏览和编辑

在此目录运行（当前项目使用 Node.js 24.x）：

```sh
npm ci
npm run dev          # http://127.0.0.1:4173/ 普通只读预览
npm run edit         # http://127.0.0.1:4186/?edit=1 本地编辑
```

`打开本地编辑器.command` 的 Finder 启动方式保留；已有编辑服务不要重复启动。

本地编辑：点击虚线框改文字、日期，增删经历/成果/技能；“资料与链接”修改联系方式。点击“保存更改”写入 `content.js`，旧文件自动存入 `.editor-backups/`。保存使用内容哈希 revision，过期窗口不会覆盖新文件。撤销只撤销未保存修改，退出有提醒。PDF 不随文字修改而变化。

本地编辑服务没有用户账号认证，只绑定本机；线上管理员登录是另一套入口。

## 连接真实云端的本机预览

```sh
npm run dev:cloud    # http://127.0.0.1:4187/admin，只在本机运行
```

本机被忽略的 `.env.local` 已配置本人 Supabase 项目，4187 已完成真实账号验收。新机器需从 `.env.example` 配置；配置缺失时显示“在线编辑尚未配置完成”，不会开放写入。4187 是本机连接真实云端的开发入口；正式站现已托管于上述 Vercel 地址。

当前云端模式与正式部署的行为：

- 页脚“编辑网站”进入 `/admin`；普通公开页面不加载编辑器。
- 管理员邮箱为 `lzm041201@gmail.com`，权限还必须匹配预设的用户 UUID，并且邮箱已确认。
- Supabase 公开注册已实际关闭，真实注册接口返回 signup_disabled；网页不提供注册入口。
- 登录状态使用 HttpOnly cookie；HTTPS 下使用 Secure、__Host- 前缀。客户端 JS 不接收日常登录 token，也不把它存入 localStorage。
- 保存接口校验 Origin、用户身份、内容和 revision；数据库函数再次验证管理员 ID。
- 保存在线内容无需重新部署；其他访客新开或刷新后读取更新。
- 最近 50 次保存前的内容保留为历史版本；恢复会再备份当前内容。
- “导出内容 / 草稿”下载 JSON，包含 revision 和是否为未保存草稿的标记。
- 公共内容读取失败时保留构建时的静态 `content.js`。这是上次构建的快照，不保证等于最近一次在线保存。在线编辑不会在读取失败后编辑这份旧快照。
- PDF 仍走 `/assets/resume.html` 阅读真实 `/resume.pdf`；这次没有加入在线 PDF 上传或样式编辑。

## 内容来源与以后改版

上线后数据库是公开文字内容的主来源，线上保存不会写回本机。改源码之前，先在后台导出最新的已保存内容，再导入本地：

```sh
npm run content:import -- /absolute/path/export.json
```

导入会校验并备份当前 `content.js`。确认导出的不是无意保留的草稿，再导入。初始云端导入文件这样生成：

```sh
npm run cloud:seed
```

此命令只生成 `supabase/seed.sql`，不上传。SQL 初始导入使用 `ON CONFLICT DO NOTHING`，不会把现有线上内容重置为本地旧稿。

## 检查与构建

```sh
npm run check
npm run test:editor
npm run test:cloud
npm run test:database
npm run check:cloud-live # 真实项目只读/拒绝访问检查；另验证注册被拒绝
npm run build
```

`test:editor` 使用临时文件夹；`test:cloud` 使用隔离的身份/数据库适配器；`test:database` 在内存中的 PostgreSQL（PGlite）执行真实迁移和权限检查。它们不会写入真实云端数据库。

首次初始化空数据库须按文件名顺序应用 `supabase/migrations/` 下全部 SQL，再执行非覆盖式 seed。当前项目已应用；不要重跑基线。第二个迁移以 PT409 修复真实 PostgREST 对 40001 的重试问题，第三个收紧平台事件函数权限。邮件目前仍用默认 SMTP，已有 mail.send 记录，用户后续提供截图确认收信，并亲自确认重设与新密码登录通过。

`dist/` 包含公开页面、登录页、编辑器静态资源、文档阅读器和 PDF，不包含环境配置、备份、SQL、后端源码或测试。V8 的编辑器资源必须随线上管理模块提供，区别于 V7 的纯静态产物；知道资源地址不会获得保存权限。`api/` 和 `lib/` 由 Vercel 作为服务端函数打包。仅将 `dist/` 放到普通静态空间可以浏览快照，但无法提供登录和在线保存。

`vercel.json` 提供 `/admin` 路由及安全响应头。资源路径假定站点部署在域名根目录。

## 文件和版本

- `content.js`：本地内容、初始导入与静态备用内容；当前正文未改动。
- `app.js` / `styles.css`：单页网站、锚点导航与展示。
- `editor.js` / `editor.css`：共用可视化编辑界面，本地与在线保存适配分开。
- `admin.html` / `admin.js` / `admin.css`：登录、退出、邮件重设密码流程。
- `api/` / `lib/cloud-api.js`：只在服务端处理认证 cookie 和云端内容请求。
- `lib/content-validation.js`：本地与线上共用的内容校验。
- `supabase/migrations/`：数据库表、私有历史与权限函数。
- `scripts/editor-*.mjs`：原有本地编辑服务和持久化。
- `ADMIN-SETUP.md`：真实账号、数据库与部署验收步骤。

V1–V7 在相邻 `portfolio-v1/` 至 `portfolio-v7/`，不改历史版本。V6 的 73 个文件和 V7 的 83 个文件均有 SHA-256 清单。相邻房价项目保持不动。原有 `npm run compare` 仍是 V6 与当前页面的历史比较工具，其 V7 标签保留了旧命名；在线功能请用 `dev:cloud` 验收。

## 首次免费地址发布记录（历史）

Production READY：dpl_4yzHCqWDRGJvgCG6njKvLxVY2g9r，Node24.x / iad1。41个白名单文件由原生Vercel工具上传；部署中的content.js取自dist/content.js，已剥离内部reviewNotes，本机源文件未改。构建约3秒，从创建至READY约10秒。生产和Development各有5个配置键，Preview不连接真实写入后台。平台Standard Protection保留预览保护，免费生产域名公开。

已完成正式HTTPS访问、真实Supabase读取、登录、保存刷新、访客更新、历史恢复、PDF实际渲染、未登录保存拒绝与私有文件404。最终云端revision6恢复原文。正式Auth Site URL为上述/admin，精确回调包含正式/admin及本机4187/admin；默认SMTP，本机恢复链路由用户确认通过，未在生产重复修改密码。

## 自有域名切换（2026-10-31）

主站https://zongmingli.com/，后台/admin。用户自行在GoDaddy注册；GoDaddy仍为注册商和权威DNS。按Vercel实时推荐设置两条根A记录216.198.79.1、64.29.17.1，www CNAME=226a37b54ead6b4c.vercel-dns-017.com。两个域名证书已签发且自动续期。www和zongmingli-portfolio.vercel.app均308跳转主域名。

生产SITE_URL=https://zongmingli.com；Supabase Auth Site URL=https://zongmingli.com/admin，精确回调保留新域名、旧免费/admin和本机/admin。使用既有41个已审查文件重新创建生产部署dpl_5VpBrCGyTKDBmrtLj3URbnbLYRUX（READY）使环境配置生效；没有改网站内容或PDF，绑定初始revision6。用户随后亲自登录新域/admin，真实保存、刷新与访客更新通过；恢复原文保存为revision8，全内容与验收前快照一致。DNS缓存曾返回旧停放地址；定向验证保留完整TLS校验，不能把定向验证冒充所有地区缓存均已刷新。详见QA与HANDOFF的最终验收记录。

自有域名最终验收已完成：正常DNS与完整TLS校验通过，www及旧免费地址308跳转保留路径；新域后台保存/刷新/公开更新通过，测试原文已完整恢复，无未保存草稿。记录custom-domain-save-verified.json，截图custom-domain-editor-verified.png。
