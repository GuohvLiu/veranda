import { createApp } from "vue";
import "@shared/styles/tokens.css";
import { applyTheme } from "@shared/theme";
import App from "./App.vue";

applyTheme();

// 预览页只在开发时挂上去。写成动态 import，构建时这块连同文件一起被剪掉，
// 产物里不会留下任何预览页的痕迹
if (import.meta.env.DEV && location.pathname === "/preview") {
  import("./dev/Preview.vue").then(({ default: Preview }) => {
    createApp(Preview).mount("#app");
  });
} else {
  createApp(App).mount("#app");
}
