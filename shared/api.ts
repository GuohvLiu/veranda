// 前后端只认这里的形状。改这个文件等于改契约，两边一起改，
// 别在前端自己拍一个 interface 出来

// 这里的字段都是真能拿到数的。拿不到的东西不进契约，
// 免得界面上留一列全是横杠、一格永远空着
export interface SiteRow {
  id: string;
  requests: number;
  errorRate: number;
  // 4xx 多是扫描器敲门，5xx 才是站点自己的事，分开给前端
  errors5xx: number;
  errors4xx: number;
}

// 跟昨日同一时段比，昨儿那个点还没有量就算不出来，给 null
export interface KnownMoves {
  requests: number | null;
  traffic: number | null;
  errorRate: number | null;
}

export interface OverviewTotals {
  requests: number;
  traffic: number;
  // 个人站一天也就几兆，光写 GB 会全是 0.00，单位跟着量级走
  trafficUnit: "GB" | "MB";
  errorRate: number;
  errorRate5xx: number;
  errorRate4xx: number;
  cacheHit: number;
  moves: KnownMoves;
}

export interface TrendSeries {
  id: string;
  values: number[];
}

export interface Overview {
  at: string;
  totals: OverviewTotals;
  sites: SiteRow[];
  dates: string[];
  trend: TrendSeries[];
}

export interface SiteKpi {
  requests: number;
  errorRate: number;
  errors: number;
  errors5xx: number;
  availability: number;
  lowDay: number;
  move: number | null;
}

export interface DayPair {
  date: string;
  requests: number;
  errors: number;
}

export interface StatusSlice {
  code: "2xx" | "3xx" | "4xx" | "5xx";
  count: number;
}

// 路径表只报有多少请求。路径级的错误数和耗时上游不给，别摆一列横杠在那儿
export interface PathRow {
  path: string;
  requests: number;
}

export interface SiteDetail {
  at: string;
  row: SiteRow;
  kpi: SiteKpi;
  week: DayPair[];
  status: StatusSlice[];
  paths: PathRow[];
}

// ---------- Cloudflare ----------

// 云上这页的点数一律现场问 Cloudflare 要。哪一块 API 没给，那块就不画，
// 不拿编好的样例顶上——这块以前就是这么错的
export interface ZoneFacts {
  zone: string;
  plan: string;
  status: string;
}

// Workers 调用上游按天给，够画七根柱子；另外三样只给窗口合计
export interface UsageDay {
  date: string;
  requests: number;
}

export interface Usage {
  workers: UsageDay[];
  today: number;
  d1Read: number;
  d1Written: number;
  kvOps: number;
  r2Ops: number;
}

// value 是上游原样给的（full、on、1.0 这种），中文说法留在前端配置里翻
export interface SettingItem {
  key: "ssl" | "minTls" | "alwaysHttps" | "hsts" | "tls13" | "http3" | "brotli";
  value: string;
  flag: boolean | null;
  // HSTS 的 max-age 是秒数，前端再换算成天
  num: number | null;
}

export interface CertItem {
  id: string;
  host: string;
  kind: "advanced" | "universal";
  status: string;
  expires: string;
}

export interface DnsRow {
  name: string;
  type: string;
  content: string;
  proxied: boolean;
}

// size 只有 D1 报得出来，R2 只给建立时间，KV 只有名字
export interface StorageItem {
  key: "d1" | "r2" | "kv";
  name: string;
  size: number | null;
  since: string | null;
}

export interface ScriptItem {
  id: string;
  updated: string;
}

export interface Cloudflare {
  at: string;
  facts: ZoneFacts;
  // 用量那块整体拿不到时给 null，页面整块不画
  usage: Usage | null;
  settings: SettingItem[];
  certs: CertItem[];
  dns: DnsRow[];
  storage: StorageItem[];
  scripts: ScriptItem[];
}

// ---------- 门户 ----------

// 门户那条不走 Access，只回这几个字段，别往里加东西
export interface PublicSite {
  id: string;
  host: string;
  online: boolean;
  ms: number | null;
}

export interface PublicStatus {
  at: string;
  sites: PublicSite[];
}

// ---------- 监控 ----------

// 一格半小时，24 小时 48 格；没探到就是 none，别拿 0 顶上
export interface MonitorCell {
  at: string;
  tone: "ok" | "slow" | "fail" | "none";
  ms: number | null;
}

export interface MonitorRow {
  id: string;
  host: string;
  cells: MonitorCell[];
  uptime: number | null;
  status: number | null;
  ms: number | null;
  fail: number;
  verdict: "ok" | "slow" | "fail" | "none";
  certDays: number | null;
}

export interface MonitorSpread {
  id: string;
  p50: number;
  p95: number;
}

export interface MonitorKpi {
  availability: number;
  failed: number;
  total: number;
  avgMs: number;
  trimmedMs: number;
  peakId: string | null;
  today: number;
  rounds: number;
  open: number;
  openAt: string | null;
}

export interface MonitorAlert {
  at: string;
  id: string;
  text: string;
  tone: "bad" | "warn" | "ok";
}

export interface MonitorRetention {
  rounds: number;
  days: number;
  size: string;
}

export interface Monitor {
  at: string;
  kpi: MonitorKpi;
  rows: MonitorRow[];
  spread: MonitorSpread[];
  alerts: MonitorAlert[];
  retention: MonitorRetention;
}
