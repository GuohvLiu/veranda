import { site } from "./index";

// 控制台的界面文字都在这儿，模板里不出现中文
export const text = {
  common: {
    loading: "加载中",
    failed: "没拿到数据",
    ms: "ms"
  },
  nav: {
    overview: "概况总览",
    cloudflare: "赛博活佛",
    monitor: "系统监控",
    group: "核心站点",
    back: "回门户"
  },
  console: {
    title: site.consoleName,
    mark: "CONSOLE",
    placeholder: "页面还没接数据",
    stub: "骨架先立着，数据从第五章起再往里填",
    missing: "没有这个页面",
    unknownSite: "没有这个站点",
    backOverview: "回总览"
  },
  overview: {
    range: "最近 24 小时 · 全站群",
    online: (n: number) => `${n} 个站点全部在线`,
    move: (v: number, note: string) => `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)}%，${note}`,
    kpi: {
      requests: "今日请求",
      traffic: "今日出站流量",
      errorRate: "错误率",
      p95: "P95 延迟",
      since: (t: string) => `截至 ${t}`,
      vsYesterday: "较昨日同一时段",
      noDownload: "不含下载",
      cacheHit: (v: string) => `缓存命中 ${v}`,
      fiveAndFour: "5xx 与 4xx",
      weekLow: "近 7 天最低",
      edge: "边缘响应",
      slowerAt: (site: string) => `${site} 偏高`
    },
    trend: {
      title: "请求量",
      sub: "按站点拆分"
    },
    table: {
      site: "站点",
      requests: "今日请求",
      errorRate: "错误率",
      p95: "P95",
      status: "状态"
    },
    status: {
      ok: "正常",
      warn: "偏慢"
    },
    quota: {
      title: "Cloudflare 用量",
      range: "近 30 天",
      note: "配额按 UTC 日历重置，北京时间早上 8 点。以后加站点不会多花钱，只多占这些额度。",
      forecast: "按当前增速估算",
      name: (key: string): string =>
        (
          ({
            workers_requests: "Workers 请求",
            d1_read: "D1 读取行数",
            d1_write: "D1 写入行数",
            r2_storage: "R2 存储",
            kv_read: "KV 读取",
            builds: "构建次数"
          }) as Record<string, string>
        )[key] ?? key
    },
    alerts: {
      title: "待处理",
      sub: "影响可用性或配额",
      count: (n: number) => `共 ${n} 项`,
      level: {
        quota: "配额",
        cert: "证书",
        config: "配置",
        perf: "性能"
      } as Record<string, string>
    },
    releases: {
      title: "最近发布"
    }
  }
};
