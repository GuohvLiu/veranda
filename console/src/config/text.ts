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
    back: "返回主页"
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
    movePoint: (v: number | null) =>
      v === null ? "—" : `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)} 个百分点`,
    kpi: {
      requests: "今日请求",
      traffic: "今日出站流量",
      errorRate: "错误率",
      since: (t: string) => `截至 ${t}`,
      vsYesterday: "较昨日同一时段",
      noDownload: "不含下载",
      cacheHit: (v: string) => `缓存命中 ${v}`,
      fiveAndFour: "5xx 与 4xx",
      // 4xx 多是扫描器敲门，5xx 才是站点自己的事，卡片上把两条拆开
      split: (s5: string, s4: string) => `5xx ${s5} · 4xx ${s4}`
    },
    trend: {
      title: "请求量",
      sub: "按站点拆分"
    },
    table: {
      site: "站点",
      requests: "今日请求",
      errorRate: "错误率",
      status: "状态"
    },
    status: {
      ok: "正常",
      warn: "需留意",
      none: "无流量"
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
      availability: "可用率 · 今日",
      move: (v: number | null) =>
        v === null ? "—" : `${v >= 0 ? "↑" : "↓"} ${Math.abs(v)}%，较昨日同时段`,
      errors: (all: number, s5: number) => `共 ${all} 次，其中 ${s5} 次为 5xx`,
      lowDay: (v: string) => `最低的一天 ${v}`
    },
    chart: {
      title: "请求与错误",
      sub: "近 7 天，左柱为请求，右柱为错误",
      requests: "请求",
      errors: "错误"
    },
    status: {
      title: "状态码",
      sub: "今日",
      total: (n: string) => `共 ${n} 次`,
      path: "热门路径",
      requests: "请求"
    }
  },
  cloudflare: {
    // 区域名从接口来，取不到就只写套餐
    zone: (zone: string, plan: string) => (zone ? `${zone} · ${plan}` : plan),
    dash: "去控制台改",
    usage: {
      workers: "Workers 调用",
      d1Read: "D1 行读取",
      d1Written: "D1 行写入",
      kvOps: "KV 请求",
      r2Ops: "R2 操作",
      // Workers 是当天的数，其余三样是七天窗口合计
      today: "今天",
      window: (n: number) => `近 ${n} 天`
    },
    trend: {
      title: "调用量",
      sub: "一天一根，最后一根是今天",
      total: (v: string) => `七天合计 ${v}`
    },
    settings: {
      title: "SSL 与安全",
      link: "去改",
      ssl: "SSL 模式",
      minTls: "最低 TLS",
      alwaysHttps: "始终 HTTPS",
      hsts: "HSTS",
      tls13: "TLS 1.3",
      http3: "HTTP/3",
      brotli: "Brotli",
      on: "已开启",
      off: "未开启",
      // HSTS 的 max-age 上游给秒，界面按天说
      days: (n: number) => `${Math.round(n / 86400)} 天`,
      // SSL 模式上游是英文枚举，在这儿翻一次
      sslMode: (v: string) =>
        ({ off: "关闭", flexible: "灵活", full: "完全", strict: "完全（严格）" })[v] ?? v
    },
    certs: {
      title: "证书",
      sub: "按到期先后",
      expires: (d: string) => `${d} 到期`,
      advanced: "专用",
      universal: "通用"
    },
    dns: {
      title: "DNS",
      sub: "只读，改了不生效，去控制台",
      link: "打开 Cloudflare",
      name: "名称",
      content: "内容",
      proxy: "代理",
      proxied: "已代理",
      dnsOnly: "仅 DNS"
    },
    scripts: {
      title: "边缘脚本",
      sub: "Workers 与最近一次上线的时间"
    },
    storage: {
      title: "存储",
      d1: "D1",
      r2: "R2",
      kv: "KV",
      since: (d: string) => `${d} 建立`,
      size: (kb: string) => `${kb} KB`
    }
  },
  monitor: {
    lead: "Worker 每 5 分钟探一次，跑在边缘上，跟被探的站点分开",
    refresh: "手动探测",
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
        {
          tone: "bad",
          title: "GitHub Actions 定时失败",
          note: "这条走 GitHub 自己的邮件，不归这里"
        }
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
