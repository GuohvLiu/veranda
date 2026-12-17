import { site } from "./index";

// 界面文案只在这一份里出现：组件负责摆位置，改字来这儿。
// 分组照页面对齐，将来加语种是换一份字典，调用点不动。
export const text = {
  common: {
    loading: "加载中",
    failed: "没拿到数据"
  },

  portal: {
    title: site.name,
    tagline: site.tagline,
    description: site.description,

    nav: {
      admin: "管理入口"
    },

    hero: {
      eyebrow: "个人站群",
      title: "把脑子里的东西，",
      accent: "存下来",
      tail: "。",
      lead: "这里放着我的博客、图书馆，还有几个自己写的软件：蜂巢授权、Omni PDF、鳄龟截图。",
      primary: "去博客看看",
      ghost: "GitHub"
    },

    status: {
      title: "站群状态",
      allOk: "全部正常",
      partial: "部分异常",
      pending: "待探测",
      waiting: "还没有探测结果，Worker 每 5 分钟跑一轮",
      foot: "每 5 分钟检查一次",
      justNow: "刚刚",
      minutesAgo: (n: number) => `${n} 分钟前`,
      ms: (n: number) => `${n} ms`,
      noMs: "无响应"
    },

    sites: {
      title: "站点",
      sub: "五个子域，各干一件事",
      allOpen: "全部开源"
    },

    feed: {
      title: "最近更新",
      sub: "博客与图书馆",
      all: "查看全部"
    },

    repos: {
      title: "开源",
      sub: "GitHub",
      isPublic: "Public",
      soon: "筹备中",
      submitted: (d: string) => `${d} 提交`
    },

    footer: {
      copyright: (year: number) => `© ${year} ${site.wordmark}`,
      github: "GitHub",
      cloudflare: "Cloudflare",
      links: "站点"
    }
  },

  dev: {
    title: "组件预览",
    cards: "卡片",
    kpis: "指标",
    pills: "状态",
    bars: "进度",
    table: "表格",
    spark: "走势",
    siteColors: "站点色",
    columns: {
      host: "站点",
      visits: "访问",
      status: "状态"
    },
    rows: {
      ok: "正常",
      warn: "偏慢",
      bad: "失联"
    }
  }
};
