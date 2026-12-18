import feed from "./generated/feed.json";

// 门户不登录也能看。站群状态走 /public/status（见 status.ts），
// 右栏那两块在构建前从 GitHub 抄一份，见 scripts/portal-feed.mjs
export interface SiteFacts {
  id: string;
  meta: string[];
}

export interface Update {
  date: string;
  title: string;
  tag: string;
}

export interface Repo {
  name: string;
  desc: string;
  lang: string;
  langColor: string;
  updated: string;
  state: string;
}

// 卡片第二行只说这站是什么。以前写"22 个作品""13 卷 514 篇"，
// 稿子一动数字就对不上，这种数不摆在门面上
export const facts: SiteFacts[] = [
  { id: "blog", meta: ["Markdown 驱动", "双主题"] },
  { id: "library", meta: ["按卷阅读", "另有珍藏"] },
  { id: "beehive", meta: ["授权签发", "需登录"] },
  { id: "pdf", meta: ["开发中", "Vue 3 / Node"] },
  { id: "turtle", meta: ["开发中", "Tauri 2 / Vue"] }
];

export const updates: Update[] = feed.updates;
export const repos: Repo[] = feed.repos;
