import type {
  AlertItem,
  CachePanel,
  CertRow,
  ChannelItem,
  Cloudflare,
  DayPair,
  DnsRow,
  ExtraBlock,
  ForecastItem,
  Incident,
  Overview,
  PathRow,
  QuotaItem,
  QuotaRow,
  ReleaseItem,
  SiteDetail,
  SiteKpi,
  SiteRelease,
  SiteRow,
  StatusSlice,
  TrendSeries
} from "../../../shared/api";

// 数字先照效果图填，形状按契约来。待处理和最近发布将来一个来自规则引擎、
// 一个来自 GitHub API，这里先当样例
const rows: SiteRow[] = [
  { id: "blog", requests: 42180, errorRate: 0.0008, p95: 96 },
  { id: "library", requests: 31640, errorRate: 0.0012, p95: 88 },
  { id: "beehive", requests: 18920, errorRate: 0.0044, p95: 212 },
  { id: "pdf", requests: 21430, errorRate: 0.0019, p95: 104 },
  { id: "snap", requests: 14300, errorRate: 0.0015, p95: 91 }
];

const quotas: QuotaRow[] = [
  { key: "workers_requests", used: 624000, limit: 3000000, unit: "次" },
  { key: "d1_read", used: 142000000, limit: 500000000, unit: "次" },
  { key: "d1_write", used: 2840000, limit: 10000000, unit: "次" },
  { key: "r2_storage", used: 3.6, limit: 10, unit: "GB" },
  { key: "kv_read", used: 182000, limit: 100000, unit: "次/日" },
  { key: "builds", used: 46, limit: 500, unit: "次" }
];

const dates = ["12-08", "12-09", "12-10", "12-11", "12-12", "12-13", "12-14"];

const trend: TrendSeries[] = [
  { id: "blog", values: [6200, 6800, 7100, 7600, 7400, 8600, 9000] },
  { id: "library", values: [4800, 5100, 5300, 5200, 5600, 5800, 6100] },
  { id: "beehive", values: [3600, 3800, 3700, 3900, 4100, 4000, 4200] },
  { id: "pdf", values: [3200, 3500, 3400, 3600, 3800, 3950, 4100] },
  { id: "snap", values: [2800, 3000, 3100, 3050, 3300, 3450, 3600] }
];

const alerts: AlertItem[] = [
  { level: "quota", text: "KV 日读取接近上限，snap 的 latest.json 没走缓存", at: "2026-12-16T07:20:00+08:00" },
  { level: "cert", text: "泛域名证书还有 27 天到期，自动续期没开", at: "2026-12-16T06:00:00+08:00" },
  { level: "config", text: "www 已解析，HSTS 还没开", at: "2026-12-13T21:10:00+08:00" },
  { level: "config", text: "blog 和主域返回同一份内容，建议 301 归一", at: "2026-12-13T10:40:00+08:00" },
  { level: "perf", text: "beehive 上次发布用了 3 分 12 秒，是平时的两倍", at: "2026-12-12T16:05:00+08:00" },
  { level: "perf", text: "pdf 的转换队列昨天积压过 4 分钟，没报警", at: "2026-12-11T20:30:00+08:00" }
];

const releases: ReleaseItem[] = [
  { id: "beehive", sha: "a3f91c7", at: "2026-12-16T08:42:00+08:00", text: "授权列表分页修正" },
  { id: "blog", sha: "7d30e54", at: "2026-12-16T07:15:00+08:00", text: "新文章 1 篇" },
  { id: "library", sha: "c8f6093", at: "2026-12-15T22:04:00+08:00", text: "珍藏馆条目 6 条" },
  { id: "snap", sha: "f45d2a8", at: "2026-12-15T19:30:00+08:00", text: "官网文案与下载页" },
  { id: "pdf", sha: "2b7c6e1", at: "2026-12-15T16:48:00+08:00", text: "工具页排序" }
];

const forecasts: ForecastItem[] = [
  { key: "kv_read", text: "接近上限", tone: "bad" },
  { key: "r2_storage", text: "还够用", tone: "ok" },
  { key: "workers_requests", text: "平稳", tone: "ok" }
];

const stamp = () => new Date().toISOString();

export function overview(): Overview {
  return {
    at: stamp(),
    totals: {
      requests: 128470,
      traffic: 6.84,
      errorRate: 0.0021,
      p95: 118,
      cacheHit: 0.914,
      moves: { requests: 6.2, traffic: -1.2, errorRate: -0.06, p95: 9 }
    },
    sites: rows,
    quotas,
    dates,
    trend,
    alerts,
    releases,
    forecasts
  };
}

// ---------- 站点详情 ----------

const dayShape = [0.86, 0.92, 0.88, 0.95, 0.9, 1, 1.02];

// 七天柱子的形状固定，由今日量反推，改总量时不用重编七个数
function weekOf(requests: number, errors: number): DayPair[] {
  return dates.map((date, i) => ({
    date,
    requests: Math.round(requests * dayShape[i]),
    errors: Math.round(errors * (0.72 + i * 0.07))
  }));
}

// 只给四条占比，5xx 用减法补，加起来必然等于总量
function statusOf(total: number, shares: [number, number, number, number]): StatusSlice[] {
  const codes: StatusSlice["code"][] = ["2xx", "3xx", "4xx", "5xx"];
  const counts = shares.map((s) => Math.round(total * s));
  counts[3] = total - counts[0] - counts[1] - counts[2];
  return codes.map((code, i) => ({ code, count: counts[i] }));
}

type SiteSeed = {
  kpi: SiteKpi;
  week: DayPair[];
  status: StatusSlice[];
  paths: PathRow[];
  extras: ExtraBlock[];
  releases: SiteRelease[];
  incidents: Incident[];
};

const details: Record<string, SiteSeed> = {
  blog: {
    kpi: {
      requests: 42180,
      errorRate: 0.0008,
      errors: 34,
      errors5xx: 4,
      p95: 96,
      p95Note: "静态资源占 74%",
      availability: 0.9999,
      lowDay: 0.9996,
      move: 2.4
    },
    week: weekOf(42180, 34),
    status: statusOf(42180, [0.958, 0.039, 0.0026, 0.0004]),
    paths: [
      { path: "/", requests: 12400, errors: 2, p95: 42 },
      { path: "/posts/vue-router-slug", requests: 3860, errors: 1, p95: 38 },
      { path: "/feed.xml", requests: 2140, errors: 0, p95: 26 },
      { path: "/sw.js", requests: 1980, errors: 6, p95: 18 },
      { path: "/assets/app-*.js", requests: 1420, errors: 0, p95: 64 }
    ],
    extras: [
      {
        key: "articles",
        title: "内容与构建",
        hint: "这个站点独有",
        link: { label: "去写一篇", href: "https://blog.guohv.com" },
        stats: [
          { label: "已发文章", value: "38" },
          { label: "上次构建", value: "42 秒" },
          { label: "图片体积", value: "18.4 MB" }
        ],
        note: "push 到 main 走 Actions 直接发布，构建失败会挡住上线。"
      }
    ],
    releases: [
      { sha: "7d30e54", state: "ok", seconds: 41, at: "2026-12-16T07:15:00+08:00", text: "新文章 1 篇" },
      { sha: "b2c81f0", state: "ok", seconds: 39, at: "2026-12-13T21:20:00+08:00", text: "暗色主题对比度修正" },
      {
        sha: "9a4d6e2",
        state: "rollback",
        seconds: 96,
        at: "2026-12-10T19:40:00+08:00",
        text: "PWA 缓存策略写错，回滚"
      }
    ],
    incidents: [
      {
        at: "2026-12-10T19:33:00+08:00",
        tone: "bad",
        text: "service worker 缓存了旧的 html，有 8 分钟 5xx 占 4.2%，回滚后恢复。"
      }
    ]
  },

  library: {
    kpi: {
      requests: 31640,
      errorRate: 0.0012,
      errors: 38,
      errors5xx: 5,
      p95: 88,
      p95Note: "搜索索引占 51%",
      availability: 0.9998,
      lowDay: 0.9992,
      move: 1.6
    },
    week: weekOf(31640, 38),
    status: statusOf(31640, [0.951, 0.046, 0.0026, 0.0004]),
    paths: [
      { path: "/", requests: 9240, errors: 1, p95: 36 },
      { path: "/open/", requests: 6820, errors: 2, p95: 42 },
      { path: "/treasure/", requests: 5410, errors: 4, p95: 58 },
      { path: "/api/search", requests: 3180, errors: 21, p95: 186 },
      { path: "/health.json", requests: 1240, errors: 0, p95: 22 }
    ],
    extras: [
      {
        key: "collections",
        title: "两馆条目",
        hint: "这个站点独有",
        link: { label: "去整理", href: "https://library.guohv.com" },
        stats: [
          { label: "开源书", value: "9 卷" },
          { label: "珍藏馆", value: "116 条" },
          { label: "死链", value: "2 条" }
        ],
        note: "health.json 每天探一次，死链挂满 12 小时才会出现在这儿。"
      }
    ],
    releases: [
      { sha: "c8f6093", state: "ok", seconds: 38, at: "2026-12-15T22:04:00+08:00", text: "珍藏馆条目 6 条" },
      { sha: "4e17b90", state: "ok", seconds: 35, at: "2026-12-14T20:12:00+08:00", text: "卷名统一成四字" },
      {
        sha: "d05a3c8",
        state: "rollback",
        seconds: 74,
        at: "2026-12-11T18:30:00+08:00",
        text: "搜索索引多算了一位，回滚"
      }
    ],
    incidents: [
      {
        at: "2026-12-11T18:26:00+08:00",
        tone: "warn",
        text: "搜索接口 P95 升到 420 ms 持续 6 分钟，索引重建中，未达报警阈值。"
      }
    ]
  },

  beehive: {
    kpi: {
      requests: 18920,
      errorRate: 0.0044,
      errors: 83,
      errors5xx: 12,
      p95: 212,
      p95Note: "D1 查询占 68%",
      availability: 0.9997,
      lowDay: 0.9981,
      move: 3.1
    },
    week: weekOf(18920, 83),
    status: statusOf(18920, [0.912, 0.054, 0.029, 0.005]),
    paths: [
      { path: "/api/licenses", requests: 4812, errors: 18, p95: 248 },
      { path: "/api/licenses/verify", requests: 3940, errors: 41, p95: 186 },
      { path: "/api/products", requests: 2105, errors: 4, p95: 142 },
      { path: "/login", requests: 1688, errors: 12, p95: 98 },
      { path: "/api/backups", requests: 604, errors: 20, p95: 412 }
    ],
    extras: [
      {
        key: "licenses",
        title: "授权",
        hint: "这个站点独有",
        link: { label: "未签发", href: "https://beehive.guohv.com" },
        stats: [
          { label: "有效授权", value: "128" },
          { label: "7 天内到期", value: "6" },
          { label: "已吊销", value: "3" }
        ],
        note: "昨天签发 4 份，最近一份 15:22。吊销不删记录，指纹留在审计日志里。"
      },
      {
        key: "usage",
        title: "数据用量",
        hint: "D1 与 R2",
        meters: [
          { label: "D1 存储", value: 184, max: 5120, text: "184 MB / 5 GB" },
          { label: "D1 日均读取", value: 96, max: 500, text: "96 万行" },
          { label: "R2 备份", value: 3.6, max: 10, text: "3.6 GB / 10 GB", tone: "amber" }
        ],
        note: "最近备份 今天 03:00 · 保留 7 份"
      }
    ],
    releases: [
      { sha: "a3f91c7", state: "ok", seconds: 12, at: "2026-12-16T08:42:00+08:00", text: "授权列表分页修正" },
      { sha: "7c2e418", state: "ok", seconds: 192, at: "2026-12-12T21:06:00+08:00", text: "迁移新增索引" },
      {
        sha: "1e90db4",
        state: "rollback",
        seconds: 14,
        at: "2026-12-10T19:33:00+08:00",
        text: "验签超时改短，误伤正常请求"
      }
    ],
    incidents: [
      {
        at: "2026-12-12T21:06:00+08:00",
        tone: "warn",
        text: "发布后的 3 分钟里 P95 升到 640 ms，D1 迁移建索引导致，未触发报警。"
      },
      {
        at: "2026-12-10T19:33:00+08:00",
        tone: "bad",
        text: "有 8 分钟 5xx 占 4.2%，验签超时从 5 秒改到 1 秒，已回滚。"
      }
    ]
  },

  pdf: {
    kpi: {
      requests: 21430,
      errorRate: 0.0019,
      errors: 41,
      errors5xx: 6,
      p95: 104,
      p95Note: "字体子集占 44%",
      availability: 0.9996,
      lowDay: 0.9988,
      move: -1.2
    },
    week: weekOf(21430, 41),
    status: statusOf(21430, [0.943, 0.053, 0.0033, 0.0006]),
    paths: [
      { path: "/api/convert", requests: 6240, errors: 22, p95: 186 },
      { path: "/api/merge", requests: 4180, errors: 6, p95: 132 },
      { path: "/api/annotate", requests: 2870, errors: 4, p95: 88 },
      { path: "/", requests: 1960, errors: 0, p95: 34 },
      { path: "/api/verify", requests: 720, errors: 9, p95: 214 }
    ],
    extras: [
      {
        key: "jobs",
        title: "转换队列",
        hint: "这个站点独有",
        link: { label: "看队列", href: "https://omni.guohv.com" },
        stats: [
          { label: "排队中", value: "3" },
          { label: "今日完成", value: "186" },
          { label: "平均耗时", value: "2.4 秒" }
        ],
        note: "文件不出本机，队列跑在用户自己的浏览器里，这里只看到任务元数据。"
      }
    ],
    releases: [
      { sha: "2b7c6e1", state: "ok", seconds: 44, at: "2026-12-15T16:48:00+08:00", text: "工具页排序" },
      { sha: "8a05d7f", state: "ok", seconds: 51, at: "2026-12-13T14:10:00+08:00", text: "签名校验去掉多余重试" },
      { sha: "6c9e2a4", state: "rollback", seconds: 88, at: "2026-12-09T11:20:00+08:00", text: "字体子集化漏字，回滚" }
    ],
    incidents: [
      {
        at: "2026-12-09T11:12:00+08:00",
        tone: "bad",
        text: "字体子集化漏字，下载 7 份文档，回滚后重新生成。"
      }
    ]
  },

  snap: {
    kpi: {
      requests: 14300,
      errorRate: 0.0015,
      errors: 21,
      errors5xx: 3,
      p95: 91,
      p95Note: "下载走 R2 占 62%",
      availability: 0.9998,
      lowDay: 0.9994,
      move: 4.8
    },
    week: weekOf(14300, 21),
    status: statusOf(14300, [0.936, 0.061, 0.0022, 0.0003]),
    paths: [
      { path: "/latest.json", requests: 5240, errors: 3, p95: 28 },
      { path: "/download/macos-arm64", requests: 2180, errors: 12, p95: 340 },
      { path: "/download/windows-x64", requests: 1960, errors: 4, p95: 310 },
      { path: "/", requests: 1420, errors: 0, p95: 46 },
      { path: "/verify", requests: 480, errors: 2, p95: 62 }
    ],
    extras: [
      {
        key: "downloads",
        title: "分发",
        hint: "这个站点独有",
        link: { label: "发新版", href: "https://snap.guohv.com" },
        stats: [
          { label: "本月下载", value: "1,240" },
          { label: "当前通道", value: "0.4.2" },
          { label: "验签通过", value: "99.2%" }
        ],
        note: "latest.json 缓存 5 分钟，minisign 公钥写死在客户端，换钥要发新版。"
      }
    ],
    releases: [
      { sha: "f45d2a8", state: "ok", seconds: 63, at: "2026-12-15T19:30:00+08:00", text: "官网文案与下载页" },
      { sha: "3b81c06", state: "ok", seconds: 58, at: "2026-12-14T10:22:00+08:00", text: "便携版打包脚本" },
      {
        sha: "c47f9e5",
        state: "rollback",
        seconds: 71,
        at: "2026-12-11T16:05:00+08:00",
        text: "签名密钥路径写死，回滚"
      }
    ],
    incidents: [
      {
        at: "2026-12-11T15:58:00+08:00",
        tone: "warn",
        text: "macOS 包下载 404 持续 12 分钟，R2 路径写错，重新上传后恢复。"
      }
    ]
  }
};

export function site(id: string): SiteDetail | null {
  const row = rows.find((r) => r.id === id);
  const seed = details[id];
  return row && seed ? { at: stamp(), row, online: true, ...seed } : null;
}

// ---------- Cloudflare ----------

const quotaCards: QuotaItem[] = [
  {
    key: "workers_requests",
    label: "Workers 请求",
    usedText: "84,200",
    limitText: "10 万",
    ratio: 0.842,
    note: "按这个用法，晚上 21 点前后会触线",
    source: ""
  },
  {
    key: "d1_read",
    label: "D1 读取行数",
    usedText: "471 万",
    limitText: "500 万",
    ratio: 0.94,
    note: "beehive 占 96%，列表按一页分页",
    source: ""
  },
  {
    key: "r2_storage",
    label: "R2 存储",
    usedText: "3.6 GB",
    limitText: "10 GB",
    ratio: 0.36,
    note: "备份 7 份占 3.4 GB，其余是静态资源",
    source: ""
  },
  {
    key: "kv_read",
    label: "KV 读取",
    usedText: "18.2 万",
    limitText: "10 万",
    ratio: 1.82,
    note: "已超，snap 的 latest.json 每个请求都读",
    source: ""
  }
];

const quotaMatrix: QuotaItem[] = [
  {
    key: "workers_requests",
    label: "Workers 请求 · 日",
    usedText: "84,200",
    limitText: "100,000",
    ratio: 0.84,
    note: "",
    source: "blog 34% · library 26% · pdf 18%"
  },
  {
    key: "workers_cpu",
    label: "Workers CPU · 日",
    usedText: "3.1 s",
    limitText: "10 s",
    ratio: 0.31,
    note: "",
    source: "beehive 验签"
  },
  {
    key: "d1_read",
    label: "D1 读取 · 日",
    usedText: "471 万",
    limitText: "500 万",
    ratio: 0.94,
    note: "",
    source: "beehive 96%"
  },
  {
    key: "d1_write",
    label: "D1 写入 · 日",
    usedText: "9.2 万",
    limitText: "10 万",
    ratio: 0.92,
    note: "",
    source: "beehive 100%"
  },
  {
    key: "d1_storage",
    label: "D1 存储",
    usedText: "184 MB",
    limitText: "5 GB",
    ratio: 0.04,
    note: "",
    source: "beehive"
  },
  {
    key: "r2_storage",
    label: "R2 存储",
    usedText: "3.6 GB",
    limitText: "10 GB",
    ratio: 0.36,
    note: "",
    source: "beehive 备份"
  },
  {
    key: "r2_read",
    label: "R2 读取 · 月",
    usedText: "12.4 GB",
    limitText: "1,000 GB",
    ratio: 0.012,
    note: "",
    source: "snap 安装包"
  },
  {
    key: "kv_read",
    label: "KV 读取 · 日",
    usedText: "182,000",
    limitText: "100,000",
    ratio: 1.82,
    note: "",
    source: "snap 100%"
  },
  {
    key: "builds",
    label: "Pages 构建 · 月",
    usedText: "46",
    limitText: "500",
    ratio: 0.09,
    note: "",
    source: "blog · library · pdf"
  },
  { key: "access_users", label: "Access 用户", usedText: "1", limitText: "50", ratio: 0.02, note: "", source: "你一个" }
];

const certs: CertRow[] = [
  { key: "cert", label: "通用证书", value: "guohv.com, *.guohv.com", badge: { text: "有效 84 天", tone: "ok" } },
  { key: "renew", label: "自动续期", value: "未开启", badge: { text: "建议打开", tone: "warn" } },
  { key: "ssl", label: "SSL 模式", value: "完全（严格）", badge: { text: "正常", tone: "ok" } },
  { key: "tls", label: "最低 TLS", value: "1.2", badge: { text: "1.3 可选", tone: "idle" } },
  { key: "hsts", label: "HSTS", value: "未开启", badge: { text: "补齐", tone: "warn" } },
  { key: "https", label: "Always HTTPS", value: "已开启", badge: { text: "正常", tone: "ok" } },
  { key: "waf", label: "WAF 拦截 · 7 天", value: "1,284 次", badge: { text: "不建议放宽", tone: "ok" } },
  { key: "bot", label: "Bot 拦截 · 7 天", value: "642 次", badge: { text: "正常", tone: "ok" } }
];

const cache: CachePanel = {
  series: [0.88, 0.9, 0.87, 0.91, 0.89, 0.9, 0.92, 0.9, 0.91, 0.89, 0.9, 0.92, 0.91, 0.914],
  overall: 0.914,
  diff: 0.012,
  rules: [
    { path: "/*.pdf", policy: "边缘 4 小时", hit: "命中 88%" },
    { path: "/assets/*", policy: "边缘 1 年", hit: "命中 99%" },
    { path: "/console/*", policy: "绕过缓存", hit: "不打边缘" },
    { path: "/latest.json", policy: "边缘 5 分钟", hit: "命中 12%" }
  ]
};

const dns: DnsRow[] = [
  { name: "guohv.com", content: "192.0.2.1", type: "A", proxied: true },
  { name: "www", content: "guohv.com", type: "CNAME", proxied: true },
  { name: "blog", content: "hvblog.guohv.workers.dev", type: "CNAME", proxied: true },
  { name: "library", content: "library-guohv.pages.dev", type: "CNAME", proxied: true },
  { name: "beehive", content: "beehive-worker.guohv.workers.dev", type: "CNAME", proxied: true },
  { name: "pdf", content: "omni-pdf.pages.dev", type: "CNAME", proxied: true },
  { name: "snap", content: "snap-turtle.pages.dev", type: "CNAME", proxied: true },
  { name: "_dmarc", content: "v=DMARC1; p=none", type: "TXT", proxied: false }
];

const channels: ChannelItem[] = [
  { name: "hvblog", kind: "Worker", at: "2026-12-14T08:31:00+08:00" },
  { name: "beehive-worker", kind: "Worker", at: "2026-12-16T08:42:00+08:00" },
  { name: "library-guohv", kind: "Pages", at: "2026-12-15T22:04:00+08:00" },
  { name: "omni-pdf", kind: "Pages", at: "2026-12-15T16:48:00+08:00" },
  { name: "snap-turtle", kind: "Pages", at: "2026-12-15T19:30:00+08:00" }
];

export function cloudflare(): Cloudflare {
  return {
    at: stamp(),
    zone: "guohv.com",
    plan: "免费计划",
    account: "guohv",
    range: "近 30 天",
    cards: quotaCards,
    matrix: quotaMatrix,
    certs,
    cache,
    dns,
    channels
  };
}
