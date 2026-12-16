import { createRouter, createWebHistory } from "vue-router";
import OverviewView from "../pages/OverviewView.vue";
import SiteView from "../pages/SiteView.vue";
import CloudflareView from "../pages/CloudflareView.vue";
import MonitorView from "../pages/MonitorView.vue";
import MissingView from "../pages/MissingView.vue";

// 就这四条，剩下全走 404。history 的 base 取 vite 的 base，
// 也就是 /console/，别在这儿再抄一遍
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "overview", component: OverviewView },
    { path: "/site/:id", name: "site", component: SiteView },
    { path: "/cloudflare", name: "cloudflare", component: CloudflareView },
    { path: "/monitor", name: "monitor", component: MonitorView },
    { path: "/:pathMatch(.*)*", name: "missing", component: MissingView }
  ]
});

export default router;
