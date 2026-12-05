# 已确认的设计反馈 — 2026-10-29

用户希望个人网站优先介绍本人、经历和能力，语气自然，不像广告或通用 AI 网站模板。

1. Home 上 Zongming Li 应该是最大的文字；去掉 Useful software / Connected systems 等占据视觉中心的口号。
2. 自我介绍、GitHub 等链接、full-stack development 和 data automation 等能力描述需要明显放大。
3. Work 不用 Build with purpose / Grounded in practice 这类巨大标题。直接展示每段经历的特点、能证明的能力以及真实结果。
4. About 简化。Education 应该是清楚的主要板块，学校、专业、毕业时间和 GPA 容易找到；Tools / Technical skills 需要更醒目、易读。
5. 整体偏普通、朴素的个人网站：浅色中性背景、深色文字、少量链接色。不要渐变字、发光效果、代码图标、装饰性网络图。
6. 去掉 Home 右侧 Interface / Data / Automation 这些用途不明确的按钮。
7. 直接写出邮箱等联系方式，不要用 Let's Talk 按钮代替，也不要求先跳进邮件客户端。
8. 保留当前旧版后再做下一版，便于比较。V1 完整保存在相邻 portfolio-v1 目录；当前 portfolio 为 V2。

这些偏好也写入 AGENTS.md，后续修改应沿用，除非用户明确改变方向。


## V3 — 在 V2 上的改进

- Download Resume 改为 View Resume，直接跳转到批准的简历 PDF，不强制下载。
- 删除 Home 的 Currently；任职是否仍在进行只看 Work 中的起止日期和 Present。
- 全白过于朴素，改为浅色底加克制的深灰区域、淡蓝和淡绿色。保留姓名和正文的清楚层级，不恢复夸张口号和渐变。
- 每一段 Work experience 作为独立卡片展示。
- About 的 Education、Technical skills、Contact 使用更有层次的卡片，避免条款/页脚式的长列表观感。
- 修改前已把完整 V2 保存到 portfolio-v2，当前 portfolio 为 V3。

## V4 — 精简内容，突出具体成果

- 加入批准简历中真实的 LinkedIn 超链接，放在 Home、About 和页脚。
- 保留 Areas I work in；移除 Selected Experience 列表，首页主按钮改成 View Experience。
- 导航及页面标题统一使用 Experience，保留现有 /work 地址。
- 每张经历卡片只展示公司、日期、职位、简短工作概述、具体成果 bullet points 和简短 Tools。
- 不展示 Demonstrated Skills，也不以其他标题重新加入同类能力标签。
- 移除当前网站的 Case Study 内容与入口，避免展示过细的工作流程及安全实现；旧链接返回 Experience。
- 有来源支持的数字要保留并突出；其他经历只描述已知事实，不捏造业务影响或数据。
- 修改前完整保留 V3 到 portfolio-v3；当前 portfolio 为 V4。

## V5 — 单页布局与去重

- 所有个人网站内容合并为一个长页面，顶部按钮滚动到对应部分，不切换页面。
- 内容顺序：Home 简介 → Experience → Education → Technical skills → Contact & resume。
- Home 简介只出现一次；移除重复的 About 自我介绍和 Areas I work in，让经历负责展示成果、技能板块负责列出工具。
- 保留已认可的配色、卡片和真实成果要点，导航固定在顶部并指示当前阅读区域。
- 旧页面地址兼容到新的页内位置；View Resume 仍打开实际 PDF 阅读页。
- 修改前完整保留 V4 到 portfolio-v4，当前 portfolio 为 V5。


## V6 — 统一板块标题，移除筛选

- Experience 作为独立大标题，下方直接展示所有经历。删除 My roles, responsibilities, and results 说明、彩色标题框、数量和 All / Software / Data / Operations 筛选。
- Education 标题移到学校信息卡片外，和 Technical skills 一样是清楚的板块大标题。
- 保持单页导航、卡片内容与个人信息不变。修改前已完整保留 V5 到 portfolio-v5。

## V7 — 可以在 UI 中自行编辑内容

- 用户希望自行修改文字、实习起止时间等信息，不必为每个小改动请求助手或修改后台代码。
- 增加本地编辑入口，支持直接编辑虚线框、增删成果/课程/技能、增删经历，以及修改公开联系方式和链接。
- 保存写入项目内容文件并自动备份；可以撤销未保存的修改。普通浏览及静态公开网站不加载编辑控件或写入接口。
- 删除 Belong 的独立绿色开发站状态框；第一条成果仍保留已在开发站测试的事实。
- 修改前完整保留 V6 到 portfolio-v6。当前为 V7。


## V8 — October 30, 2026: authenticated online editing

User wants a visible edit entry with email/password, a single approved administrator and no public registration, while preserving the current website appearance. Administrator email: `lzm041201@gmail.com`. Preserve V7. Implement and test before requesting final public-deployment approval. Current changes add authentication and online content/history adapters; real cloud setup remains pending the correct account connection. Existing content and PDF remain unchanged.
