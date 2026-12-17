<script setup lang="ts">
import type { Site } from "../config";
import SiteIcon from "./SiteIcon.vue";

withDefaults(defineProps<{ site: Site; meta?: string[] }>(), {
  meta: () => []
});
</script>

<template>
  <a
    class="card"
    :style="{ '--span': site.span, '--c': `var(--site-${site.id})` }"
    :href="`https://${site.host}`"
    target="_blank"
    rel="noreferrer"
  >
    <div class="top">
      <span class="ico"><SiteIcon :id="site.id" /></span>
      <div>
        <h3>{{ site.name }}</h3>
        <div class="host mono">{{ site.host }}</div>
      </div>
    </div>

    <p class="desc">{{ site.desc }}</p>

    <div class="meta">
      <template v-for="(m, i) in meta" :key="m">
        <b>{{ m }}</b>
        <span v-if="i < meta.length - 1" class="dot">·</span>
      </template>
      <span class="go">
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </div>
  </a>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  /* 一张卡片占几格写在数据里，窄屏统一压成一格，不让它撑出隐式列 */
  grid-column: span var(--span, 1);
  min-height: 164px;
  padding: 21px 21px 16px;
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-lg);
  box-shadow: var(--v-shadow);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}
.card:hover {
  border-color: color-mix(in srgb, var(--c) 34%, var(--v-line));
  box-shadow: 0 4px 16px rgba(24, 32, 60, 0.06);
}

.top {
  display: flex;
  align-items: center;
  gap: 11px;
}
.ico {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--c) 9%, #fff);
}
.ico :deep(svg) {
  stroke: var(--c);
}

h3 {
  font-size: 15px;
  font-weight: 600;
}
.host {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--v-faint);
}

.desc {
  margin-top: 14px;
  font-size: 12.5px;
  line-height: 1.85;
  color: var(--v-body);
}

.meta {
  display: flex;
  align-items: center;
  margin-top: auto;
  padding-top: 14px;
  font-size: 11.5px;
  color: var(--v-faint);
}
.meta b {
  font-weight: 500;
  color: var(--v-muted-soft);
}
.dot {
  margin: 0 6px;
  color: var(--v-line-2);
}
.go {
  display: grid;
  place-items: center;
  width: 25px;
  height: 25px;
  margin-left: auto;
  border: 1px solid var(--v-line);
  border-radius: 50%;
}
.go svg {
  width: 11px;
  height: 11px;
  fill: none;
  stroke: var(--v-muted-soft);
  stroke-width: 2;
}

@media (max-width: 1180px) {
  .card {
    grid-column: span 1;
  }
}

@media (max-width: 640px) {
  .card {
    min-height: 0;
    padding: 18px 18px 14px;
  }
  .desc {
    margin-top: 12px;
  }
  .meta {
    padding-top: 12px;
  }
}
</style>
