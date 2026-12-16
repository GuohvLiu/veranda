import type {
  AlertItem,
  ForecastItem,
  Overview,
  QuotaRow,
  ReleaseItem,
  SiteDetail,
  SiteRow,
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

export function site(id: string): SiteDetail | null {
  const row = rows.find((r) => r.id === id);
  return row ? { at: stamp(), row } : null;
}
