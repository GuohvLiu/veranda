import type { CachePanel, CertRow, ChannelItem, Cloudflare, DnsRow, QuotaItem } from "../../../shared/api";

// 云上那一页还没接真源，数字照效果图填，形状按契约来
const stamp = () => new Date().toISOString();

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
  { key: "hsts", label: "HSTS", value: "已开启", badge: { text: "半年", tone: "ok" } },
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
    plan: "Free Website",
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
