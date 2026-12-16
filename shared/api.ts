// 前后端只认这里的形状。改这个文件等于改契约，两边一起改，
// 别在前端自己拍一个 interface 出来

export interface SiteRow {
  id: string;
  requests: number;
  errorRate: number;
  p95: number;
}

export interface KnownMoves {
  requests: number;
  traffic: number;
  errorRate: number;
  p95: number;
}

export interface OverviewTotals {
  requests: number;
  traffic: number;
  errorRate: number;
  p95: number;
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

export interface SiteDetail {
  at: string;
  row: SiteRow;
}
