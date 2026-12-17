# Veranda

把几个子域收进一个门厅，顺手看看它们还活着没。

门户 https://www.guohv.com · 控制台 https://www.guohv.com/console

一个 Worker 同时干三件事：托管门户与控制台这两个静态前端、给控制台供数据、每 5 分钟探一次各站并落库。没有数据库，状态全压在 KV 的一个键上。

## 工程骨架

```
veranda/
├─ shared/              两端共用的契约与外观
│  ├─ api.ts            接口类型（Overview / SiteDetail / PublicStatus）
│  ├─ site.json         站点身份：名字、落款、域名、许可
│  ├─ sites.json        五个子域的清单
│  ├─ theme.ts          把站点色和品牌色注成 CSS 变量
│  ├─ components/       BaseCard、KpiCard、DataTable 这类外壳
│  └─ styles/tokens.css 颜色、圆角、字体、间距
├─ portal/              门户，base 为 /
├─ console/             控制台，base 为 /console/
├─ worker/              接口、探测、静态资源兜底
└─ docs/                设计稿、项目约定、云上笔记
```

npm workspaces 管三个包，命令都在根目录跑：

| 命令 | 做什么 |
| --- | --- |
| `npm run dev` | 三个包一起起：门户 5173、控制台 5174、Worker 8787 |
| `npm run build` | 先控制台后门户，产物都进根目录 `dist/` |
| `npm run clean` | 清掉 `dist/` 根那层，留下 `console/`；`build` 自带这一步 |
| `npm run check` | 三个包各跑一遍 `vue-tsc` / `tsc --noEmit` |
| `npm run lint` | ESLint 扫全仓，规则只留官方推荐集、TS 推荐集、Vue essential |
| `npm run format` | Prettier 按 2 空格、双引号、100 列重排，提交前手动跑 |
| `npm run dev -w worker` | 只起 Worker |

本地打开 `http://127.0.0.1:8787/console/` 就看到的是打包后的真东西——Worker 用 `ASSETS` 把 `dist/` 递出来，和线上同一套路径。改前端时用 5174 那个带热更新的，接口跨到 8787。

CI 只有一个 job：装依赖、跑 lint、跑 check、跑 build，三样全过才算过。`npm run format` 不进 CI——排版这种事放进流水线，规则一改就是满屏红，提交前手动跑一次更省事。

## 配置约定

页面上的字、站点的身份、颜色，一律从配置读，模板里不写中英文硬编码。这条是为了以后改口吻、加站点时只动一处。

- `shared/site.json`：站点本身。名字 `Veranda`、落款 `GUOHV`、主域 `www.guohv.com`、控制台路径 `/console`、时区 `Asia/Shanghai`。
- `shared/sites.json`：五个子域。每条的 `id` 是路由和接口里的 key，`host` 是取数时匹配的域名，`span` 控制门户里卡片的宽度。加站只改这个文件，控制台侧栏、门户卡片、探测列表都跟着变。
- `portal/src/config/`、`console/src/config/`：`index.ts` 收口配置，`text.ts` 放文案，`menu.ts` 放侧栏项。文案带参数的一律写成函数，比如 `kpi.split(5xx, 4xx)`。
- 颜色只有一处来源：`shared/styles/tokens.css` 定义变量，`shared/theme.ts` 在挂载前把品牌色和站点色写上去。

## 密钥变量

`worker/wrangler.jsonc` 里 `vars` 放不值钱的，`secrets` 放真凭据。

| 名字 | 形态 | 用途 |
| --- | --- | --- |
| `CF_API_TOKEN` | secret | 读 zone 的 GraphQL 分析数据，只要 Zone → Analytics → Read |
| `CF_ZONE_ID` | var | `guohv.com` 的 zone id，取数范围就它一个 |
| `ACCESS_TEAM_DOMAIN` | var | `goohv.cloudflareaccess.com` |
| `ACCESS_AUD` | var | Access 应用的 AUD，用来验 JWT |
| `DEV_BYPASS` | var | 只给本地开，线上永远留空字符串 |
| `ALERT_WEBHOOK` | var | 留空则告警只打日志 |

本地两个文件，都在 `.gitignore` 里：

- 根目录 `.env`：`CF_API_TOKEN` + `CF_ZONE_ID`，给脚本用。
- `worker/.dev.vars`：`DEV_BYPASS=1` + `CF_API_TOKEN`。`wrangler dev` 只认这个文件，不认 `.env`。

键名照 `.env.example` 抄，值自己填。

## 数据来源

总览和站点详情走 Cloudflare 的 GraphQL 一个端点，六段查询挂在同一次请求里：按天的准数、按站点按天的请求、按天的状态码、今日按路径、昨日同期、昨日按站点。免费计划拿不到 TTFB 分位，P95 这格固定是横杠。

状态判定和错误率分开算：

- 错误率 = (4xx + 5xx) / 请求数，页面上拆成两条显示，因为 4xx 大半是扫描器在试路径。
- 站点是否在线、可用率，只看 5xx。
- 日界是 UTC，页面标注「日界按 UTC」，早上八点前算前一天。

探测走另一条线：`*/5 * * * *` 的 cron 依次请求五个子域，把 `{at, probes:[{id,status,ms}]}` 追加进 KV 的 `health` 键，30 天封顶。门户的站群状态读 `GET /public/status`——这条路径在 Access 覆盖范围之外，因为门户是公开的，不能要求登录。

## 云上设置

下面这些都在 Cloudflare 控制台点，顺序有讲究：先有域名和 Worker，才有 Access 应用可挂；先有令牌，才能灌 secret。

### 域名路由

Workers & Pages → `veranda` → Settings → Domains & Routes，绑 `www.guohv.com`，用 Custom Domain 而不是 Route。Custom Domain 会顺带把 DNS 记录和边缘证书一起建好，Route 得自己补。

`workers_dev` 关着，`*.workers.dev` 那个地址不对外。构建产物靠 `assets.directory = ../dist` 挂上去，没有对应文件时交给 Worker 里的 Hono 处理。

### 访问应用

Zero Trust → Access → Applications → Add an application → Self-hosted，域名填 `www.guohv.com`，路径四条都要加：

```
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

头像 → API 凭据 → API 令牌 → 创建令牌 → 从头开始 Custom，选 **Zone** 起点（不是 Account）：

1. 资源类型从「所有区域」改成「特定区域」，选 `guohv.com`。
2. 权限搜索 `analytics`，勾「分析和日志 → Analytics」的「读取」。
3. 过期时间留「无过期时间」，IP 过滤留空。
4. 「继续以显示摘要」→ 核对 → 「创建令牌」。

令牌值只显示一次。灌进 Worker 时走文件，别打印到屏幕：

```powershell
Get-Content -Raw .\cf-analytics-token.txt | npx wrangler secret put CF_API_TOKEN
```

起点选 Zone 之后，可选列表里只剩区域级权限，账户级的压根不出现；要账户级得「添加新策略」再挂一条。

为什么只勾一条 Analytics 读取：Worker 查数据只走这一个接口，写 KV 走的是 binding 不走 API，不需要任何权限。收窄到一条之后，这个令牌真漏出去，别人也只拿得到访问统计。

为什么不复用本机 `wrangler` 那份登录凭据：那份是本机 OAuth 的产物，会随刷新失效，权限也比这里需要的大得多，而且它只活在用户目录里，进不了 Worker 的 secret。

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
- `CLOUDFLARE_ACCOUNT_ID`：`24e0bc798b7517398f22ce9dfd3bde8c`

放 Secrets 而不是写进仓库，是因为 Actions 只在运行时注入、日志里自动打码，代码里永远看不到。仓库是私有的，但公开之后这条尤其重要。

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

`build` 的产物必须先在 `dist/` 里，`deploy` 才拿得到。部署只换代码和静态资源，已经写进 Worker 的 secret（比如取数那个 `CF_API_TOKEN`）不会被覆盖，KV 里的历史数据也照旧。线上跑起来之后，`https://www.guohv.com/` 应该能看到五个站的状态，控制台要过 Access 登录。

Cloudflare 上踩过的坑都记在 `docs/云上笔记.md`，界面路径、字段名弃用、采样系数、日界、令牌权限这些都在那儿。

## 开源许可

MIT
