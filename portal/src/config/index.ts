import siteRaw from "@shared/site.json";
import sitesRaw from "@shared/sites.json";

// site.json 是站群身份的唯一一份，vite.config 读它填标题，页面读它取名称和外链，
// 两边看到的永远是同一处
export const site = siteRaw;

export interface Site {
  id: string;
  host: string;
  name: string;
  short: string;
  /** 页脚图标悬停时露出的名字，全小写，跟其他几站的写法一致 */
  tip: string;
  color: string;
  span: number;
  desc: string;
  repo: string | null;
  login: boolean;
  features: string[];
}

// 五个子域也只有一个来源，页面不许自己写站点名和颜色
export const sites: Site[] = sitesRaw as Site[];

// 页脚友链只列已经上线的站；排在最右的是门户自己，不列进来
const FRIEND_IDS = ["blog", "library", "beehive", "pdf", "turtle"];

export const friends = sites.filter((s) => FRIEND_IDS.includes(s.id));
