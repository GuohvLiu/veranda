import site from "./site.json";
import sites from "./sites.json";

// 站点色和品牌色写在 JSON 里，这里转成 CSS 变量交给样式用。
// 挂载之前调用一次，样式里不出现任何十六进制站点色
export function applyTheme(): void {
  const root = document.documentElement;

  root.style.setProperty("--v-brand", site.themeColor.brand);

  for (const s of sites) {
    root.style.setProperty(`--site-${s.id}`, s.color);
  }
}
