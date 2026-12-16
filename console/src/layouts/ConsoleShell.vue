<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { site, sites } from "../config";
import { text } from "../config/text";

const route = useRoute();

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
  <div class="shell">
    <aside>
      <RouterLink class="brand" to="/">
        <span class="mark">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.6" y="4.4" width="16.8" height="2.2" rx="0.9" />
            <rect x="4.6" y="7.6" width="2.6" height="8.8" rx="0.8" />
            <rect x="10.7" y="7.6" width="2.6" height="8.8" rx="0.8" />
            <rect x="16.8" y="7.6" width="2.6" height="8.8" rx="0.8" />
            <rect x="3.6" y="17.4" width="16.8" height="2.2" rx="0.9" />
          </svg>
        </span>
        <b>{{ site.wordmark }}</b>
        <span class="suffix">{{ text.console.mark }}</span>
      </RouterLink>

      <nav class="nav">
        <RouterLink to="/">{{ text.nav.overview }}</RouterLink>
        <RouterLink to="/cloudflare">{{ text.nav.cloudflare }}</RouterLink>
        <RouterLink to="/monitor">{{ text.nav.monitor }}</RouterLink>
      </nav>

      <p class="group">{{ text.nav.group }}</p>

      <nav class="sites">
        <RouterLink v-for="s in sites" :key="s.id" :to="`/site/${s.id}`">
          <span class="dot" :style="{ background: `var(--site-${s.id})` }"></span>
          {{ s.short }}
        </RouterLink>
      </nav>
    </aside>

    <div class="main">
      <header>
        <h1>{{ title }}</h1>
        <a class="back" href="/">{{ text.nav.back }}</a>
      </header>

      <div class="body">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: 216px 1fr;
  min-height: 100vh;
  background: var(--v-bg-soft);
}

aside {
  display: flex;
  flex-direction: column;
  padding: 18px 12px;
  background: var(--v-surface);
  border-right: 1px solid var(--v-line);
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 8px 20px;
}
.mark {
  display: block;
  width: 25px;
  height: 25px;
  color: var(--v-brand);
}
.mark svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
}
b {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 2.4px;
}
.suffix {
  font-size: 10.5px;
  color: var(--v-faint);
  letter-spacing: 1.4px;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav a {
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 10px;
  font-size: 13px;
  color: #4c525b;
  border-radius: var(--v-radius-sm);
}
.nav a:hover {
  background: var(--v-bg);
}
.nav a.router-link-exact-active {
  color: var(--v-brand);
  background: var(--v-brand-bg);
  font-weight: 500;
}

.group {
  margin: 22px 0 8px;
  padding-left: 10px;
  font-size: 11px;
  color: var(--v-faint);
}

.sites {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.sites a {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 35px;
  padding: 0 10px;
  font-size: 12.5px;
  color: #565d69;
  border-radius: var(--v-radius-sm);
}
.sites a:hover {
  background: var(--v-bg);
}
.sites a.router-link-exact-active {
  background: var(--v-bg);
  color: var(--v-ink);
}
.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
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
h1 {
  font-size: 15px;
  font-weight: 600;
}
.back {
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
</style>
