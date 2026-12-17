import { createApp } from "vue";
import "@shared/styles/tokens.css";
import "./styles/element.css";
import { applyTheme } from "@shared/theme";
import App from "./App.vue";
import router from "./router";

// 站点色和品牌色在挂载前注进去，样式里只认变量
applyTheme();

createApp(App).use(router).mount("#app");
