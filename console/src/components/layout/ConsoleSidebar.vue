<script setup lang="ts">
import { computed } from "vue";
import { Fold } from "@element-plus/icons-vue";
import { site, sites } from "../../config";
import { navItems } from "../../config/menu";
import { text } from "../../config/text";
import IconButton from "../ui/IconButton.vue";
import BrandMark from "./BrandMark.vue";

const props = defineProps<{ inDrawer?: boolean }>();
defineEmits<{ toggle: [] }>();

// 抽屉里不用收起按钮，收起来之后这个位置让给页头
const showToggle = computed(() => !props.inDrawer);
</script>

<template>
  <div class="side">
    <div class="brand">
      <RouterLink class="logo" to="/" :title="site.consoleName">
        <BrandMark />
      </RouterLink>

      <RouterLink class="word" to="/">{{ site.wordmark }}</RouterLink>

      <IconButton
        v-if="showToggle"
        class="fold"
        flush
        :label="text.console.collapse"
        @click="$emit('toggle')"
      >
        <el-icon><Fold /></el-icon>
      </IconButton>
    </div>

    <nav class="nav">
      <RouterLink v-for="item in navItems" :key="item.to" :to="item.to">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <p class="group">{{ text.nav.group }}</p>

    <nav class="sites">
      <RouterLink v-for="s in sites" :key="s.id" :to="`/site/${s.id}`">
        <span class="dot" :style="{ background: `var(--site-${s.id})` }"></span>
        <span>{{ s.short }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.side {
  display: flex;
  flex-direction: column;
  width: var(--v-sidebar);
  height: 100%;
  padding: 0 12px 18px;
  overflow-y: auto;
  background: var(--v-surface);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 8px 18px;
}

.logo {
  display: block;
  flex: none;
  width: 25px;
  height: 25px;
  color: var(--v-brand);
}

.word {
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 2.4px;
}

.fold {
  margin-left: auto;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav a {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 34px;
  padding: 0 10px;
  font-size: 13px;
  color: var(--v-body);
  border-radius: var(--v-radius-sm);
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    transform 0.1s ease;
}
.nav a .el-icon {
  font-size: 16px;
  color: var(--v-muted);
  transition: color 0.16s ease;
}
.nav a:hover {
  background: var(--v-bg);
}
.nav a:hover .el-icon {
  color: var(--v-body);
}
.nav a:active {
  transform: scale(0.985);
}
.nav a:focus-visible {
  outline: 2px solid var(--v-brand);
  outline-offset: -2px;
}
.nav a.router-link-exact-active {
  color: var(--v-brand);
  background: var(--v-brand-bg);
  font-weight: 500;
}
.nav a.router-link-exact-active .el-icon {
  color: var(--v-brand);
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
  color: var(--v-body);
  border-radius: var(--v-radius-sm);
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    transform 0.1s ease;
}
.sites a:hover {
  background: var(--v-bg);
}
.sites a:active {
  transform: scale(0.985);
}
.sites a:focus-visible {
  outline: 2px solid var(--v-brand);
  outline-offset: -2px;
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
</style>
