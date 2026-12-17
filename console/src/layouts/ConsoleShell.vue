<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Expand, Menu } from "@element-plus/icons-vue";
import StatusPill from "@shared/components/StatusPill.vue";
import BrandMark from "../components/layout/BrandMark.vue";
import ConsoleSidebar from "../components/layout/ConsoleSidebar.vue";
import IconButton from "../components/ui/IconButton.vue";
import { useMediaQuery } from "../composables/useMediaQuery";
import { site, sites } from "../config";
import { text } from "../config/text";

const route = useRoute();

// 窄屏整条侧栏收进抽屉，宽屏留一条可收起的常驻栏
const compact = useMediaQuery("(max-width: 959px)");
const STORE_KEY = "veranda.sidebar.collapsed";
const collapsed = ref(localStorage.getItem(STORE_KEY) === "1");
const drawer = ref(false);

watch(collapsed, (v) => localStorage.setItem(STORE_KEY, v ? "1" : "0"));
// 换页就把抽屉合上，别让浮层压着新内容
watch(() => route.fullPath, () => (drawer.value = false));
// 从窄屏转回宽屏时抽屉没用了，顺手关掉
watch(compact, () => (drawer.value = false));

const openAside = () => {
  if (compact.value) drawer.value = true;
  else collapsed.value = false;
};

// 站点详情页的页头换成面包屑，站名不再在正文里重复一遍
const current = computed(() => sites.find((s) => s.id === String(route.params.id)));
const onSite = computed(() => route.name === "site" && !!current.value);
const host = computed(() => current.value?.host ?? "");
const repo = computed(() => current.value?.repo ?? "");

// 页头标题认路由名，站点详情换成那个站的名字，其余一律落到 404 那句
const title = computed(() => {
  switch (route.name) {
    case "overview":
      return text.nav.overview;
    case "cloudflare":
      return text.nav.cloudflare;
    case "monitor":
      return text.nav.monitor;
    case "site": {
      const id = String(route.params.id);
      return sites.find((s) => s.id === id)?.name ?? text.console.unknownSite;
    }
    default:
      return text.console.missing;
  }
});
</script>

<template>
  <div class="shell" :class="{ off: collapsed && !compact, compact }">
    <aside v-if="!compact" class="aside">
      <ConsoleSidebar @toggle="collapsed = true" />
    </aside>

    <div class="main">
      <header>
        <div v-if="compact || collapsed" class="brand-pill">
          <RouterLink class="brand-pill__logo" to="/" :title="site.consoleName">
            <BrandMark />
          </RouterLink>
          <IconButton
            flush
            :label="compact ? text.console.menu : text.console.expand"
            @click="openAside"
          >
            <el-icon><Menu v-if="compact" /><Expand v-else /></el-icon>
          </IconButton>
        </div>

        <template v-if="onSite">
          <span class="crumb">{{ text.site.crumb }} /</span>
          <h1 class="addr">{{ host }}</h1>
          <StatusPill :label="text.site.online" tone="ok" />
          <div class="acts">
            <a :href="`https://${host}`" target="_blank" rel="noreferrer">{{ text.site.open }}</a>
            <a v-if="repo" :href="`https://github.com/${repo}`" target="_blank" rel="noreferrer">
              {{ text.site.code }}
            </a>
          </div>
        </template>
        <template v-else>
          <h1>{{ title }}</h1>
          <a class="back" href="/" target="_blank" rel="noreferrer">{{ text.nav.back }}</a>
        </template>
      </header>

      <div class="body">
        <RouterView :key="route.fullPath" />
      </div>
    </div>

    <el-drawer
      v-if="compact"
      v-model="drawer"
      class="side-drawer"
      direction="ltr"
      size="var(--v-sidebar)"
      :with-header="false"
      :append-to-body="false"
    >
      <ConsoleSidebar in-drawer />
    </el-drawer>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: var(--v-sidebar) minmax(0, 1fr);
  min-height: 100vh;
  background: var(--v-bg-soft);
  transition: grid-template-columns 0.18s ease;
}
.shell.off {
  grid-template-columns: 0 minmax(0, 1fr);
}
/* 侧栏收进抽屉时只剩主内容一栏，别留着那 216px 的空位 */
.shell.compact {
  grid-template-columns: minmax(0, 1fr);
}

.aside {
  overflow: hidden;
  background: var(--v-surface);
  border-right: 1px solid var(--v-line);
}
/* 收起来的时候别留一条竖线在左边 */
.shell.off .aside {
  border-right-color: transparent;
}

.main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
header {
  display: flex;
  align-items: center;
  height: 60px;
  padding: 0 28px;
  background: var(--v-surface);
  border-bottom: 1px solid var(--v-line);
}

/* 收起或窄屏时，页头左边这枚描边胶囊顶替侧栏的品牌位 */
.brand-pill {
  display: flex;
  flex: none;
  align-items: center;
  gap: 2px;
  height: 34px;
  padding: 0 3px;
  margin-right: 14px;
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-sm);
}
.brand-pill__logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 3px;
  color: var(--v-brand);
  border-radius: var(--v-radius-sm);
  transition: background-color 0.15s ease;
}
.brand-pill__logo:hover {
  background: var(--v-bg);
}

h1 {
  min-width: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* 面包屑那截压小一点，和地址之间只留一个斜杠的距离 */
.crumb {
  flex: none;
  margin-right: 3px;
  font-size: 12px;
  font-weight: 400;
  color: var(--v-faint);
  white-space: nowrap;
}
.addr {
  font-size: 13.5px;
  font-weight: 500;
  white-space: nowrap;
}
header :deep(.pill) {
  margin-left: 10px;
  white-space: nowrap;
}
.acts {
  display: flex;
  flex: none;
  gap: 8px;
  margin-left: auto;
}
.acts a {
  padding: 5px 12px;
  font-size: 12px;
  color: var(--v-text-btn);
  border: 1px solid var(--v-line);
  border-radius: 6px;
  white-space: nowrap;
}
.acts a:hover {
  color: var(--v-brand);
  border-color: var(--v-brand);
}
.back {
  flex: none;
  margin-left: auto;
  font-size: 12.5px;
  color: var(--v-muted);
}
.back:hover {
  color: var(--v-brand);
}

.body {
  padding: 24px 28px;
}

@media (max-width: 959px) {
  header {
    padding: 0 16px;
  }
  .body {
    padding: 16px;
  }
}

@media (max-width: 640px) {
  .crumb {
    display: none;
  }
  .brand-pill {
    margin-right: 10px;
  }
  .acts a {
    padding: 5px 9px;
    font-size: 11.5px;
  }
}
</style>
