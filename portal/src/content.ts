// 门户不登录也能看，这一章的数是写死的，第四章换成 /api 的返回。
// 形状照着接口摆：换数据时只换取数那一层，模板不用动
export interface SiteFacts {
  id: string;
  meta: string[];
}

export interface Probe {
  host: string;
  ms: number;
  ok: boolean;
}

export interface Update {
  date: string;
  title: string;
  tag: "blog" | "library" | "beehive";
}

export interface Repo {
  name: string;
  desc: string;
  lang: string;
  langColor: string;
  updated: string;
  state: "public" | "soon";
}

// 卡片的第二行：博客 22 个作品，图书馆 13 卷 514 篇、珍藏 4 类。
export const facts: SiteFacts[] = [
  { id: "blog", meta: ["22 个作品", "12-15 更新"] },
  { id: "library", meta: ["13 卷 514 篇", "4 类珍藏"] },
  { id: "beehive", meta: ["授权签发", "需登录"] },
  { id: "pdf", meta: ["待开源", "Vue 3 / Node"] },
  { id: "snap", meta: ["待开源", "Tauri 2 / Vue"] }
];

export const probes: Probe[] = [
  { host: "blog.guohv.com", ms: 96, ok: true },
  { host: "library.guohv.com", ms: 88, ok: true },
  { host: "beehive.guohv.com", ms: 212, ok: true },
  { host: "omni.guohv.com", ms: 104, ok: true },
  { host: "snap.guohv.com", ms: 91, ok: true }
];

// 探测是每隔五分钟一轮，这里当作两分钟前刚跑完
export const probedMinutesAgo = 2;

// 取自三个仓库的最近提交，界面上不露 commit 前缀
export const updates: Update[] = [
  { date: "12-15", title: "窄屏页脚收起社交图标行", tag: "blog" },
  { date: "12-15", title: "额度章注明数字取用时间", tag: "library" },
  { date: "12-15", title: "卷一校对：修事实和几处措辞", tag: "library" },
  { date: "12-15", title: "示例路径与仓库目录保持一致", tag: "beehive" },
  { date: "12-15", title: "侧栏友链名统一小写", tag: "beehive" }
];

export const repos: Repo[] = [
  {
    name: "GuohvLiu / hv-blog",
    desc: "Vue 3 + Vite，作品集与代码清单，Markdown 驱动，静态预渲染。",
    lang: "Vue",
    langColor: "#41b883",
    updated: "12-15",
    state: "public"
  },
  {
    name: "GuohvLiu / library",
    desc: "把笔记整理成按卷阅读的书，另有珍藏馆收网盘资料。",
    lang: "Vue",
    langColor: "#41b883",
    updated: "12-15",
    state: "public"
  },
  {
    name: "GuohvLiu / beehive",
    desc: "Hono + D1 + R2，按机器指纹签发授权文件的平台。",
    lang: "TypeScript",
    langColor: "#e34f26",
    updated: "12-15",
    state: "public"
  },
  {
    name: "GuohvLiu / omni-pdf",
    desc: "在浏览器界面里处理 PDF，文件留在本机，不做账号与云存储。",
    lang: "Vue 3 / Node",
    langColor: "#41b883",
    updated: "待开源",
    state: "soon"
  },
  {
    name: "GuohvLiu / snap-turtle",
    desc: "鳄龟截图，Tauri 2 + Vue 3，标注、取词、翻译与归档，翻译走本地模型。",
    lang: "Rust / Vue",
    langColor: "#ffc131",
    updated: "待开源",
    state: "soon"
  }
];
