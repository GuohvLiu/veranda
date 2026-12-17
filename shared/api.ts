// 前后端只认这里的形状。改这个文件等于改契约，两边一起改，
// 别在前端自己拍一个 interface 出来

// p95 是 number | null：分位耗时上游不保证给，取不到就是 null。
// 前端把 null 当成「这一项没有」，整格整列都不出现，不拿横杠占着位置
export interface SiteRow {
  id: string;
  requests: number;
  errorRate: number;
  // 4xx 多是扫描器敲门，5xx 才是站点自己的事，分开给前端
  errors5xx: number;
  errors4xx: number;
  p95: number | null;
}

// 跟昨日同一时段比，昨儿那个点还没有量就算不出来，给 null
export interface KnownMoves {
  requests: number | null;
  traffic: number | null;
  errorRate: number | null;
  p95: number | null;
}

export interface OverviewTotals {
  requests: number;
  traffic: number;
  // 个人站一天也就几兆，光写 GB 会全是 0.00，单位跟着量级走
  trafficUnit: "GB" | "MB";
  errorRate: number;
  errorRate5xx: number;
  errorRate4xx: number;
  p95: number | null;
  cacheHit: number;
  moves: KnownMoves;
}

export interface QuotaRow {
  key: string;
  used: number;
  limit: number;
  unit: string;
}

export interface TrendSeries {
  id: string;
  values: number[];
}

export interface AlertItem {
  level: "quota" | "cert" | "config" | "perf";
  text: string;
  at: string;
}

export interface ReleaseItem {
  id: string;
  sha: string;
  at: string;
  text: string;
}

export interface ForecastItem {
  key: string;
  text: string;
  tone: "ok" | "warn" | "bad";
}

export interface Overview {
  at: string;
  totals: OverviewTotals;
  sites: SiteRow[];
  quotas: QuotaRow[];
  dates: string[];
  trend: TrendSeries[];
  alerts: AlertItem[];
  releases: ReleaseItem[];
  forecasts: ForecastItem[];
}

export interface SiteKpi {
  requests: number;
  errorRate: number;
  errors: number;
  errors5xx: number;
  p95: number | null;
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

export interface PathRow {
  path: string;
  requests: number;
  // 路径级的错误数与分位同样拿不到，给 null 让前端打横杠
  errors: number | null;
  p95: number | null;
}

export interface SiteRelease {
  sha: string;
  state: "ok" | "rollback";
  seconds: number;
  at: string;
  text: string;
}

export interface Incident {
  at: string;
  tone: "warn" | "bad";
  text: string;
}

// 站点独有的那块靠 extras 传，里面给什么渲染什么，
// 前端不用认识站点 id，加第六个站也不用改页面
export interface ExtraStat {
  label: string;
  value: string;
  note?: string;
}

export interface ExtraMeter {
  label: string;
  value: number;
  max: number;
  text: string;
  tone?: "brand" | "amber" | "red";
}

export interface ExtraRow {
  label: string;
  value: string;
  note?: string;
}

export interface ExtraBlock {
  key: string;
  title: string;
  hint?: string;
  link?: { label: string; href: string };
  stats?: ExtraStat[];
  meters?: ExtraMeter[];
  rows?: ExtraRow[];
  note?: string;
}

export interface SiteDetail {
  at: string;
  row: SiteRow;
  kpi: SiteKpi;
  week: DayPair[];
  status: StatusSlice[];
  paths: PathRow[];
  extras: ExtraBlock[];
  releases: SiteRelease[];
  incidents: Incident[];
}

// ---------- Cloudflare ----------

// 读不到的字段给 null，页面显示 —，不拿 0 顶上冒充真实值
export interface QuotaItem {
  key: string;
  label: string;
  usedText: string | null;
  limitText: string | null;
  ratio: number | null;
  note: string;
  source: string;
}

export interface CertRow {
  key: string;
  label: string;
  value: string;
  badge?: { text: string; tone: "ok" | "warn" | "bad" | "idle" };
}

export interface CacheRule {
  path: string;
  policy: string;
  hit: string;
}

export interface CachePanel {
  series: number[];
  overall: number;
  diff: number;
  rules: CacheRule[];
}

export interface DnsRow {
  name: string;
  content: string;
  type: string;
  proxied: boolean;
}

export interface ChannelItem {
  name: string;
  kind: "Worker" | "Pages";
  at: string;
}

export interface Cloudflare {
  at: string;
  zone: string;
  plan: string;
  account: string;
  range: string;
  cards: QuotaItem[];
  matrix: QuotaItem[];
  certs: CertRow[];
  cache: CachePanel;
  dns: DnsRow[];
  channels: ChannelItem[];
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
