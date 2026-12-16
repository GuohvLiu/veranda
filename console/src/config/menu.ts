import type { Component } from "vue";
import { Cloudy, Monitor, Odometer } from "@element-plus/icons-vue";
import { text } from "./text";

// 侧栏顶部三项，顺序和图标都跟着这里走，加一项就在这儿补一行
export interface NavItem {
  to: string;
  label: string;
  icon: Component;
}

export const navItems: NavItem[] = [
  { to: "/", label: text.nav.overview, icon: Odometer },
  { to: "/cloudflare", label: text.nav.cloudflare, icon: Cloudy },
  { to: "/monitor", label: text.nav.monitor, icon: Monitor }
];
