// 控制台的界面文字都在这儿，模板里不出现中文
export const text = {
  common: {
    loading: "加载中",
    failed: "没拿到数据",
    ms: "ms",
    empty: "还没接上数据"
  },
  nav: {
    overview: "概况总览",
    cloudflare: "赛博活佛",
    monitor: "系统监控",
    group: "全部站点",
    back: "回门户"
  },
  console: {
    menu: "菜单",
    collapse: "收起侧栏",
    expand: "展开侧栏",
    missing: "没有这个页面",
    unknownSite: "没有这个站点",
    backOverview: "回总览"
  },
  overview: {
    range: "今日累计 · 日界按 UTC",
    online: (n: number) => `${n} 个站点全部在线`,
    offline: (n: number) => `${n} 个站点连不上`,
    probing: "在线状态待探测",
    // 昨日同一时段还没量的时候算不出涨跌，给个横杠比瞎猜好
    move: (v: number | null, note: string) =>
      v === null ? "—" : `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)}%，${note}`,
    // 错误率比的是百分点，挂个百分号会让人当成相对涨幅
    movePoint: (v: number | null) => (v === null ? "—" : `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)} 个百分点`),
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
      // 4xx 多是扫描器敲门，5xx 才是站点自己的事，卡片上把两条拆开
      split: (s5: string, s4: string) => `5xx ${s5} · 4xx ${s4}`,
      noP95: "免费计划不提供"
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
      warn: "需留意",
      none: "无流量"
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
  },
  site: {
    crumb: "全部站点",
    online: "在线",
    open: "打开站点",
    code: "查看代码",
    kpi: {
      requests: "今日请求",
      errorRate: "错误率",
      p95: "P95 延迟",
      availability: "可用率 · 今日",
      move: (v: number | null) => (v === null ? "—" : `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)}%，较昨日同时段`),
      errors: (all: number, s5: number) => `共 ${all} 次，其中 ${s5} 次为 5xx`,
      lowDay: (v: string) => `最低的一天 ${v}`
    },
    chart: {
      title: "请求与错误",
      sub: "近 7 天，左柱为请求，右柱为错误",
      requests: "请求",
      errors: "错误"
    },
    extras: {
      title: "站点自有",
      sub: "文章数、卷数这类"
    },
    status: {
      title: "状态码",
      sub: "今日",
      total: (n: string) => `共 ${n} 次`,
      path: "热门路径",
      requests: "请求",
      errors: "错误",
      p95: "P95"
    },
    releases: {
      title: "最近发布",
      ok: "成功",
      rollback: "已回滚",
      seconds: (n: number) => `${n} 秒`
    },
    incidents: {
      title: "最近异常",
      sub: "连续 3 次探测失败才记一条",
      count: (n: number) => `近 7 天共 ${n} 条`
    }
  },
  cloudflare: {
    zone: (zone: string, plan: string, account: string) => `${zone} · ${plan} · 账号 ${account}`,
    dash: "去控制台改",
    cards: {
      limit: (v: string) => `日上限 ${v}`,
      failed: "读取失败"
    },
    matrix: {
      title: "配额矩阵",
      sub: "谁在吃额度",
      resource: "资源",
      used: "已用",
      limit: "上限",
      share: "占比",
      source: "主要来源",
      over: "超限"
    },
    certs: {
      title: "证书与安全",
      link: "去改"
    },
    cache: {
      title: "缓存命中",
      sub: "近 14 天",
      overall: "整体命中率",
      diff: (v: string) => `较上周 ${v} pt`
    },
    dns: {
      title: "DNS",
      sub: "只改记录，改不了去官网",
      link: "打开 Cloudflare",
      name: "名称",
      content: "内容",
      proxy: "代理",
      ttl: "TTL",
      proxied: "已代理",
      dnsOnly: "仅 DNS",
      auto: "自动"
    },
    channels: {
      title: "发布通道",
      sub: "Workers 与 Pages"
    }
  },
  monitor: {
    lead: "Worker 每 5 分钟探一次，跑在边缘上，跟被探的站点分开",
    refresh: "手动探一次",
    done: "刚记下一轮",
    skipped: "一分钟内只留一轮，刚才那回已经记过了",
    notify: (email: string) => `告警收件人 ${email}`,
    kpi: {
      availability: "30 天可用率",
      failed: (fail: number, total: number) => `共 ${fail} 次失败 / ${total} 次探测`,
      avg: "平均响应",
      avgNote: (site: string, trimmed: number) => `${site} 拉高整体，去尾是 ${trimmed} ms`,
      avgPeak: (site: string) => `${site} 偏高`,
      avgOnly: "全部站点一起算",
      today: "今日探测",
      todayNote: (n: number, rounds: number) => `${n} 个站点 × ${rounds} 轮`,
      open: "未处理告警",
      openAt: (t: string) => `最近一次 ${t}`,
      openNone: "还没响过"
    },
    cells: {
      title: "探测记录",
      sub: "近 24 小时，每格 30 分钟",
      legend: { ok: "正常", slow: "慢", fail: "失败", none: "无数据" } as Record<string, string>
    },
    spread: {
      title: "响应分布",
      sub: "近 24 小时，深色为 P50，浅色到 P95",
      scale: (ms: number) => `满格 ${ms} ms`
    },
    detail: {
      title: "探测明细",
      sub: "按站点看最近一次结果",
      site: "站点",
      status: "状态码",
      ms: "响应",
      cert: "证书剩余",
      fail: "连续失败",
      verdict: "检查结果",
      none: "无响应",
      days: (n: number) => `${n} 天`
    },
    verdict: {
      ok: "正常",
      slow: "慢",
      fail: "失败",
      none: "没探过"
    },
    rules: {
      title: "告警规则",
      sub: "故意迟钝一点",
      items: [
        { tone: "warn", title: "连续 2 次失败记黄", note: "只写进 KV，不发信" },
        { tone: "bad", title: "连续 3 次失败记红并发信", note: "一刻钟还没恢复才来打扰人" },
        { tone: "warn", title: "单次响应超过 400 ms 记慢", note: "偏慢的站常态就这样，不当故障" },
        { tone: "bad", title: "证书剩余不足 14 天发信", note: "等接上只读 token 才读得到" },
        { tone: "bad", title: "GitHub Actions 定时失败", note: "这条走 GitHub 自己的邮件，不归这里" }
      ]
    },
    alerts: {
      title: "告警记录",
      sub: "近 30 天",
      empty: "还没响过"
    },
    retention: {
      title: "数据留存",
      sub: "KV health 一个键",
      rounds: (n: number) => `已存 ${n} 轮`,
      perDay: "每次一行，站点一起写",
      cap: (days: number) => `超过 ${days} 天自动清掉`,
      size: (v: string) => `现在 ${v}`
    }
  }
};
