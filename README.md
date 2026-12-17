# Veranda 个人门户网站

线上地址 [www.guohv.com](https://www.guohv.com/) · 控制台 [www.guohv.com/console](https://www.guohv.com/console)

[![许可](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-MIT-3b5bdb?style=flat-square)](LICENSE)[![ci](https://img.shields.io/github/actions/workflow/status/GuohvLiu/veranda/ci.yml?branch=main&label=ci&style=flat-square)](https://github.com/GuohvLiu/veranda/actions/workflows/ci.yml)[![Vue](https://img.shields.io/badge/Vue-3-42b883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)[![Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)

托管门户与控制台两个静态前端、五分钟探一次各站。没有数据库，状态放在一个 KV 键上。

## 目录一览

- [界面预览](#界面预览)
- [技术选型](#技术选型)
- [快速开始](#快速开始)
- [工程骨架](#工程骨架)
- [常用命令](#常用命令)
- [配置约定](#配置约定)
- [密钥变量](#密钥变量)
- [数据来源](#数据来源)
- [云上设置](#云上设置)
- [自动部署](#自动部署)
- [分支发布](#分支发布)
- [仓库外观](#仓库外观)
- [仓库侧的开关](#仓库侧的开关)
- [项目状态](#项目状态)
- [开源许可](#开源许可)

## 界面预览

| 门户首页 | 控制台总览 |
| --- | --- |
| ![门户首页](screenshots/portal.png) | ![控制台总览](screenshots/console.png) |

| 站点详情 | 云上配置 |
| --- | --- |
| ![站点详情](screenshots/site.png) | ![云上配置](screenshots/cloudflare.png) |

![探测记录](screenshots/monitor.png)

门户五张卡片按 `span` 排成两行，前一行三张各占两格，后一行两张各占三格；卡片底下那两条性质来自 `portal/src/content.ts`，右栏的最近更新与开源仓库在构建前从 GitHub 抄一份。控制台左侧是站点列表，右侧依次是总览、云上、监控三页。

指向别的子域或外部站点的链接一律 `target="_blank"` 加 `rel="noreferrer"`：门户顶栏那五个入口、站群卡片、首屏的去博客、页脚、仓库列表，控制台的打开站点、查看代码、返回主页，点下去都开新标签页，原来那一页还在。门面是拿来当入口的，点一下就被替代掉，回头还得再找回来。

门户的断点取 1180、900、640、420 四档，和站群里其他微站一套尺度，改版时不用另记一套数：

| 档位 | 卡片 | 首屏与顶栏 |
| --- | --- | --- |
| > 1180 | 六列，按 `span` 拼成两行 | 左文右状态，顶栏一行 |
| ≤ 1180 | 三列，每张都占一格 | 改竖排，状态面板移到文案下面 |
| ≤ 900 | 两列 | 边距收到 24，字号降一档 |
| ≤ 640 | 单列 | 顶栏折两行，导航横着滑，管理入口留在第一行右侧 |
| ≤ 420 | 单列 | 标题与边距再压一档 |

卡片跨度写在 `shared/sites.json` 的 `span` 里，落地时走 CSS 变量 `--span`，窄屏由媒体查询统一压成一格，不靠内联样式改 `grid-column`。

## 技术选型

前端 `Vue 3.5` + `Vite 8` + `TypeScript 6`，控制台加 `vue-router` 与 `Element Plus`（按需引入，不进口整包）；Worker 侧 `Hono`，静态资源交给 Workers 的 `assets` 直接出；类型检查统一 `vue-tsc` / `tsc --noEmit`。

没有数据库、没有 ORM、没有登录系统。控制台的身份交给 Cloudflare Access，Worker 只做 JWT 验签；历史数据落在 KV。

## 快速开始

需要 Node.js 22 及以上，包管理器用 npm。

```powershell
npm install
npm run dev
```

三个包一起起：门户 `http://127.0.0.1:5173/`、控制台 `http://127.0.0.1:5174/console/`、Worker `http://127.0.0.1:8787/`。前两个带热更新，接口请求跨到 8787。

只想看打包后的真实形态，直接开 `http://127.0.0.1:8787/console/`——Worker 用 `ASSETS` 把 `dist/` 递出来，路径和线上同一套。这条需要本地调用假令牌：`worker/.dev.vars` 里 `DEV_BYPASS=1`，请求头带 `Cf-Access-Jwt-Assertion: dev` 即可。

接口验一下：

```powershell
curl.exe -H "Cf-Access-Jwt-Assertion: dev" http://127.0.0.1:8787/api/overview
```

## 工程骨架

```text
veranda/
├─ shared/                两端共用的契约与外观
│  ├─ api.ts              接口类型：Overview / SiteDetail / PublicStatus
│  ├─ site.json           站点身份：名字、落款、域名、控制台路径、时区
│  ├─ sites.json          五个子域的清单，卡片宽度也在这
│  ├─ theme.ts            把站点色与品牌色注成 CSS 变量
│  ├─ components/         BaseCard、KpiCard、DataTable、StatusPill 这类外壳
│  └─ styles/tokens.css   颜色、圆角、字体、间距
├─ portal/                门户，base 为 /
│  ├─ public/_headers     静态资源的两个安全头
│  ├─ src/generated/      构建前从 GitHub 抄来的仓库与最近提交
│  └─ src/                首屏、站群状态、配置
├─ console/               控制台，base 为 /console/
│  └─ src/pages/          总览、站点详情、云上、监控
├─ worker/                接口、探测、静态资源兜底
│  ├─ src/api/            stats（站群取数）、cloudflare（云上那页）、index
│  ├─ src/middleware/     Access 验签
│  ├─ src/monitor/        探测与 KV 存储
│  └─ wrangler.jsonc      Worker 的全部云上配置
├─ scripts/
│  ├─ clean-dist.mjs      构建前清 dist 根，保留 console
│  └─ portal-feed.mjs     构建前抓一次 GitHub，写 portal/src/generated
├─ screenshots/           README 用的截图
└─ docs/                  设计稿与云上笔记，本地保留，不入库
```

`dist/` 布局固定：根是门户，`dist/console` 是控制台。部署时整目录挂到 Worker 的 `ASSETS`。

## 常用命令

命令都在根目录跑。

| 命令 | 做什么 |
| --- | --- |
| `npm run dev` | 三个包一起起：门户 5173、控制台 5174、Worker 8787 |
| `npm run build` | 先清 `dist` 根，再控制台、门户，产物都进 `dist/` |
| `npm run clean` | 只清 `dist/` 根那层，留下 `console/`；`build` 自带这一步 |
| `npm run check` | 三个包各跑一遍 `vue-tsc` / `tsc --noEmit` |
| `npm run lint` | ESLint 扫全仓，只留官方推荐集、TS 推荐集、Vue essential |
| `npm run format` | Prettier 按 2 空格、双引号、100 列重排，提交前手动跑 |
| `npm run dev -w worker` | 只起 Worker |

排版不进 CI：`npx prettier --check .` 目前还有一批文件不合规，放进流水线就是满屏红；提交前手动跑一次更省事。

## 配置约定

页面上的字、站点身份、颜色，一律从配置读，模板里不写中英文硬编码。为了以后改口吻、加站点时只动一处。

- `shared/site.json`：站点本身。名字、落款、主域、控制台路径、时区。
- `shared/sites.json`：五个子域。`id` 是路由与接口里的 key，`host` 是取数时匹配的域名，`span` 控制门户卡片宽度。加站只改这个文件，控制台侧栏、门户卡片、探测列表都跟着变。
- `portal/src/config/`、`console/src/config/`：`index.ts` 收口配置，`text.ts` 放文案，`menu.ts` 放侧栏项。带参数的文案写成函数，比如 `kpi.split(5xx, 4xx)`。
- 颜色只有一处来源：`shared/styles/tokens.css` 定义变量，`shared/theme.ts` 在挂载前把品牌色与站点色写上去。

## 密钥变量

`worker/wrangler.jsonc` 里 `vars` 放不值钱的，`secrets` 放真凭据。

| 名字 | 形态 | 用途 |
| --- | --- | --- |
| `CF_API_TOKEN` | Worker secret | 只读地读区域与账户：分析、DNS、证书、设置、Workers、D1、R2、KV，见[取数令牌](#取数令牌) |
| `CF_ZONE_ID` | var | `guohv.com` 的 zone id，取数范围就它一个 |
| `CF_ACCOUNT_ID` | var | 账号 id，账户级的几条接口要它；每次请求都在地址里，不算机密 |
| `ACCESS_TEAM_DOMAIN` | var | `goohv.cloudflareaccess.com` |
| `ACCESS_AUD` | var | Access 应用的 AUD，用来验 JWT |
| `DEV_BYPASS` | var | 只给本地开，线上永远留空字符串 |
| `ALERT_WEBHOOK` | var | 留空则告警只打日志 |
| `CLOUDFLARE_API_TOKEN` | 仓库 secret | 流水线部署用，四项权限见[自动部署](#自动部署) |
| `CLOUDFLARE_ACCOUNT_ID` | 仓库 secret | 同上，账号 id |

本地两个文件，都在 `.gitignore` 里：

- 根目录 `.env`：`CF_API_TOKEN` + `CF_ZONE_ID`，给本地脚本用。
- `worker/.dev.vars`：`DEV_BYPASS=1` + `CF_API_TOKEN`。`wrangler dev` 只认这个文件，不认 `.env`。

键名照 `.env.example` 抄，值自己填。部署只替换代码和静态资源，已经写进 Worker 的 secret 不会被覆盖。

## 数据来源

总览与站点详情走 Cloudflare 的 GraphQL 一个端点，六段查询挂在同一次请求里：按天的准数、按站点按天的请求、按天的状态码、今日按路径、昨日同期、昨日按站点。

状态判定和错误率分开算：

- 错误率 = (4xx + 5xx) / 请求数，页面上拆成两条，因为 4xx 大半是扫描器在试路径。
- 站点是否在线、可用率，只看 5xx；可用率按 `1 - 5xx / 请求数`。
- 日界是 UTC，页面标注「日界按 UTC」，早上八点前算前一天。

探测走另一条线：`*/5 * * * *` 的 cron 依次请求五个子域，把 `{at, probes:[{id,status,ms}]}` 追加进 KV 的 `health` 键，30 天封顶。门户的站群状态读 `GET /public/status`——这条路径在 Access 覆盖之外，门户是公开的，不能要求登录。

监控页明细里那列「证书剩余」也不是估的：五个站都挂在同一个区域下，共用的那张证书哪天到期它们就哪天到期，所以直接问 `ssl/certificate_packs`，取最早到期的一张算天数，一小时缓存一次，问不到就空着。

云上那页整块现取，一个数都不编：

| 块 | 端点 |
| --- | --- |
| 区域名、套餐、状态 | `GET /zones/:id` |
| DNS 记录 | `GET /zones/:id/dns_records` |
| SSL 模式、最低 TLS、始终 HTTPS、TLS 1.3、HTTP/3、Brotli、HSTS | `GET /zones/:id/settings` |
| 证书与到期日 | `GET /zones/:id/ssl/certificate_packs` |
| 边缘脚本与最后上线时间 | `GET /accounts/:id/workers/scripts` |
| D1 库、R2 桶、KV 键空间 | `/accounts/:id/d1/database`、`/r2/buckets`、`/storage/kv/namespaces` |
| 今日调用、七天行读写与操作数 | GraphQL `workersInvocationsAdaptive`、`d1AnalyticsAdaptiveGroups`、`kvOperationsAdaptiveGroups`、`r2OperationsAdaptiveGroups` |

哪一条没取到，那一块就不画，页面不会留一行横杠等人猜。WAF 拦截次数与账户配额上限这两样在免费计划下拿不到稳定的真数，界面里索性不给位置。

门户右栏的「最近更新」和「开源」也不是手抄的：`scripts/portal-feed.mjs` 在构建前抓一次 GitHub，把仓库描述、语言、最后推送时间，以及五个仓最新一条非合并提交写进 `portal/src/generated/feed.json`。抓不到就沿用上一次的文件；一条都没抓到就当这次没跑，页面宁可少一块，也不显示过期的假更新。仓库清单取自 `shared/sites.json` 的 `repo` 字段，加站时只改那一个文件。`GITHUB_TOKEN` 有就带上，CI 里能避开匿名限流。

接口一共六条：

| 路径 | 说明 |
| --- | --- |
| `GET /api/overview` | 总览：总量、错误率、七日曲线、各站摘要 |
| `GET /api/sites/:id` | 站点详情：按日明细、路径分布、可用率 |
| `GET /api/cloudflare` | 云上那页：DNS、证书、SSL 设置、边缘脚本、存储与用量，全现取 |
| `GET /api/monitor` | 探测历史，取 KV 里最近若干轮，附各站证书剩余天数 |
| `POST /api/monitor/probe` | 手动触发一轮探测 |
| `GET /public/status` | 公开的站群在线状态，Access 之外 |

错误体统一 `{"error":"unauthorized" | "not_found" | "upstream"}`。

## 云上设置

下面这些都在 Cloudflare 控制台点，顺序有讲究：先有域名和 Worker，才有 Access 应用可挂；先有令牌，才能灌 secret。

### 域名路由

Workers & Pages → `veranda` → Settings → Domains & Routes，绑 `www.guohv.com`，用 Custom Domain 而不是 Route。Custom Domain 会顺带把 DNS 记录和边缘证书一起建好，Route 得自己补。

`workers_dev` 关着，`*.workers.dev` 那个地址不对外。构建产物靠 `assets.directory = ../dist` 挂上去，没有对应文件时交给 Worker 里的 Hono 处理。

### 访问应用

Zero Trust → Access → Applications → Add an application → Self-hosted，域名填 `www.guohv.com`，路径四条都要加：

```text
www.guohv.com/console
www.guohv.com/console/*
www.guohv.com/api
www.guohv.com/api/*
```

少一条就是「页面进得去、接口 401」。策略建一条 `only-liu`，动作 Allow，条件 Emails 等于 `liu@guohv.com`。会话时长 24 小时。

为什么是四条不是一条：Access 的路径规则里 `/console` 和 `/console/*` 是两回事，前者管空路径，后者管子路径下的资源，只写带星号那条，直接敲 `/console` 会被放过去；`/api` 同理。

为什么接口必须一起挡：打包出来的前端只是壳子，所有数据都走 `/api`。只挡页面不挡接口，等于把数据留在明面上。

为什么策略只留一个邮箱：进控制台的只有一个人，多一个身份就多一条能被试的路。24 小时会话是折中——换机器、清 Cookie 之后不用天天收验证码，再长就没什么意义了。

建完在应用概览里抄两个值填进 `wrangler.jsonc`：Application Audience (AUD) 和团队域。

### 取数令牌

头像 → API 凭据 → API 令牌 → 创建令牌，挑模板里的 **读取所有资源**（179 项权限，全是读）：

1. 名称填一个能认出来的，比如 `veranda-read`。
2. 三张策略是模板带出来的：所有区域、所有账户、用户（成员资格与用户详情）。不用改。
3. 过期时间留「无过期时间」，IP 过滤留空。
4. 「继续以显示摘要」→ 核对 → 「创建令牌」。

令牌值只显示一次。灌进 Worker 时走文件，别打印到屏幕：

```powershell
Get-Content -Raw .\cf-read-token.txt | npx wrangler secret put CF_API_TOKEN
```

为什么不是照最小权限一条条勾：云上那页要问 DNS、证书、区域设置、Workers、D1、R2、KV、四个 GraphQL 数据集，加起来二十来项，横跨区域与账户两级，漏一项那一块就是空的；而漏了不会报错，只会安静地少一块。模板一把给全，且只有读——这个令牌真漏出去，别人也只能看，改不了任何东西。

为什么这次是新建而不是改旧那条：Cloudflare 编辑已有令牌不会改令牌值，给旧令牌加权限的话，Worker 那边一行都不用动。只是旧那条叫 `veranda-analytics`，名字看不出用途，索性按用途另起一条，新值重灌一次 secret 也就一分钟。

为什么不复用本机 `wrangler` 那份登录凭据：那份是本机 OAuth 的产物，会随刷新失效，权限也比这里需要的大得多（还带写），而且它只活在用户目录里，进不了 Worker 的 secret。

为什么留「无过期时间」：这是只读令牌，自动过期的麻烦（忘了换、监控悄悄停摆）比收益大。真要收紧，在控制台改过期时间后重灌一次 secret 就行。

### 严格传输

区域级 HSTS，一次管住所有子域。选 `guohv.com` → SSL/TLS → 边缘证书 → 页面最底的「HSTS」卡片 →「启用 HSTS」。

弹层两步，坑都在第二步：

1. 先滚到底，勾「我了解 HTTP 严格传输安全 (HSTS)」，「下一步」才可点。
2. 顶部有个总开关「启用 HSTS」，默认关。只填 `max-age` 就保存，卡片只会刷新「上次更改时间」，响应头一条不多。开关打开，`max-age` 选「6 个月（推荐）」，勾「将 HSTS 策略应用于子域」，preload 不动。

`max-age` 那个下拉要点右端箭头才展开，键盘上下键没用。

门户仓里的 `_headers` 已经不写 HSTS 了，只剩 `X-Content-Type-Options` 和 `Referrer-Policy`。两处各写一份迟早对不上。

### 组织名称

登录页抬头那串字也是控制台里的设置，不是代码。

Zero Trust → 可重用组件 → 自定义页面 →「访问登录页面」→ 管理 → 「您的组织的名称」填 `GUOHV` → 保存。

这里的名称同时决定登录页标题和 App Launcher 的抬头。`Zero Trust → 设置` 里那栏是「团队域」，管的是 `goohv.cloudflareaccess.com` 的前缀，改它会连带 IdP 和客户端一起换，跟组织名不是一回事。

## 自动部署

推上 main 就上线，不用再在本地敲命令。

流程是两段：`check` 干活（装依赖、lint、类型检查、构建），过了之后 `deploy` 才跑，重新构建一次再交给 `wrangler deploy`。`develop` 和 PR 只走到 `check`，不碰线上——避免一个还在改的分支把站挂掉。`concurrency` 按分支分组并开了 `cancel-in-progress`，同一个分支连推几次，前面那次直接让位，否则两次部署会抢同一个 Worker，后完成的那次反而覆盖掉新的。

### 一次配置

**第一步，在 Cloudflare 建一个部署令牌。**

头像 → API 凭据 → API 令牌 → 创建令牌 → 从头开始 Custom。这个令牌和取数那个不是一回事：取数只需要读分析数据，部署要动 Worker 本身，所以另建一个，失败或泄漏时能单独吊销，不用连累另一个。

权限四项，一项都不能少：

| 权限 | 级别 | 少了会怎样 |
| --- | --- | --- |
| Workers Scripts → 编辑 | 账户 | 传不上去，第一步就 403 |
| Workers KV Storage → 编辑 | 账户 | 部署前要核对 `HEALTH` 这个绑定在账号里存在，没权限连核对都做不了 |
| Workers Routes → 编辑 | 区域 `guohv.com` | 无法绑定 `www.guohv.com` 这个自定义域 |
| Account Settings → 读取 | 账户 | 已经显式传了账号 ID，平时用不上；留着是防以后不带 ID 跑时卡住 |

资源范围上，前两项和最后一项选「整个账户」，`Workers Routes` 选「特定区域 → guohv.com」。建完把值复制走，页面刷新就没了。

**第二步，塞进 GitHub 仓库。**

仓库 → Settings → Secrets and variables → Actions → New repository secret，两条：

- `CLOUDFLARE_API_TOKEN`：上一步的令牌值
- `CLOUDFLARE_ACCOUNT_ID`：账号 id，控制台首页右下角或 URL 里那串

放 Secrets 而不是写进仓库，是因为 Actions 只在运行时注入、日志里自动打码，代码里永远看不到。

**第三步，推一次代码。**

`push` 到 main 就会触发。Actions 页面上能看到两段任务依次跑，`deploy` 那段的末尾会打印新版本 ID 和绑定到的域名。

### 为什么不用登录态

本地 `npx wrangler deploy` 靠的是浏览器登录留下的 OAuth 凭据，存在用户目录里。这套东西进不了 CI：没有浏览器给它授权，刷新之后还会失效。API Token 是给机器用的，能随时吊销、权限可以收窄到刚好够用，所以流水线上只认它。

### 手动兜底

Token 没配好或者 Cloudflare 抽风时，本地照样能发：

```powershell
npm run check
npm run build
cd worker
npx wrangler deploy
```

`build` 的产物必须先在 `dist/` 里，`deploy` 才拿得到。线上跑起来之后，`https://www.guohv.com/` 应该能看到五个站的状态，控制台要过 Access 登录。

## 分支发布

- `main` 是线上，受保护：只能通过 PR 合并，不能直推，也不许强推、不许删。
- `develop` 是日常，随便推，只跑检查不发版。
- 两个分支之外不留别的分支，做功能先开分支，合完就删。

## 仓库外观

别人点进来先看到的是仓库头图、描述、话题和右侧那张社交预览卡。这些都不在代码里，得在网页上单独填。

- 描述与主页：`Settings` → 顶部 `Description` 填一句话，`Website` 填 `https://www.guohv.com`。描述会出现在搜索结果和链接卡片里。
- 话题：同一处 `Topics` 加 `cloudflare-workers`、`cloudflare-access`、`vue3`、`monitoring` 这类词，别人按标签能找到。
- 社交预览图：`Settings` → `Social preview` → `Edit` → 上传 `.github/social-preview.jpg`（1280×640）。不传的话，分享链接时 GitHub 只会抓 README 里第一张图，或者干脆一片灰。这张图要放进仓库，不然换电脑就找不到了。
- 合并策略：`Settings` → `General` 底部，只留 squash 和 merge，开 `Automatically delete head branches`。合并完分支自动消失，省得攒一堆。

## 仓库侧的开关

这几处都在 `Settings` 里，配错了会安静地卡住流程，所以把踩过的记下来。

- 分支保护要先有公开仓库。私有仓库点 `Branches` 里的 `Add branch protection rule` 会报 `Upgrade to GitHub Pro or make this repository public`，跟账号权限无关，是套餐限制。所以顺序是：先公开，再上保护。
- 保护项里 `Require approvals` 填 0、`Require status checks` 留空。前者填 1 会让单人项目自己批不了自己的 PR；后者一旦勾了某个检查名，检查没跑起来（比如改了文件名）就会把 `main` 锁死，等真需要时再勾。
- 管理员能越过保护直接推。`enforce_admins` 关着的时候，owner 用 API 或本地照样能直推 `main`，保护只对普通推送生效。这是留给自己的后门，平时不用，改动还是走 PR。
- Actions 的 `Secrets` 只放两条：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。仓库设置里的密钥不会进代码，也不会出现在日志里，但**每个仓库要各自填一遍**，新建仓库忘了填，第一次跑就会停在 `wrangler` 那一步。
- 别开 `Dependabot`。它不是只提示，而是直接开 PR、建分支；一个周末就能挂出四条 `dependabot/*`，跟「只留 `main` 和 `develop`」直接冲突。要看依赖版本，本地 `npm outdated` 更省事。
- 社交预览图没有接口，只能在网页上点。`Settings` → `Social preview` 是网页上传，REST API 里没有对应端点，所以这张图只能是「文件在仓库里 + 手动上传一次」。

## 项目状态

- 线上与 `main` 同源，每次合并由流水线发布。
- 格式化以 `.prettierrc.json` 为准，`.editorconfig` 管编辑器那一层的缩进与换行，两边写的是同一套规则。
- 三个前端面上的数都是线上真接口给的：站群统计走 GraphQL，云上那页逐端点现取，门户的更新与仓库在构建前从 GitHub 抄。仓里没有样例数据，也没有 `mock` 模块。
- 拿不到稳定真数的几样——账户配额上限、WAF 拦截次数、发布记录——不摆位置，等真有稳的接口再放回来。
- 数据没回来时先铺骨架屏，版式不会跳，也不会先白一屏再突然撑开。

## 开源许可

MIT，见 [LICENSE](LICENSE)。
