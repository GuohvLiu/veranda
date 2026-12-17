<script setup lang="ts">
import { sites } from "../config";
import { text } from "../config/text";
import type { Update } from "../content";

defineProps<{ updates: Update[] }>();

// 标签上的字取站点短名，标签色取站点色，两样都不用再抄一遍
const labelOf = (tag: string) => sites.find((s) => s.id === tag)?.short ?? "";
</script>

<template>
  <div>
    <div class="sec-head">
      <h2>{{ text.portal.feed.title }}</h2>
      <span class="sub">{{ text.portal.feed.sub }}</span>
    </div>

    <div class="list">
      <div v-for="u in updates" :key="u.title" class="item">
        <span class="date num">{{ u.date }}</span>
        <span class="title">{{ u.title }}</span>
        <span class="tag" :style="{ '--c': `var(--site-${u.tag})` }">{{ labelOf(u.tag) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sec-head {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 6px;
}
h2 {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.2px;
}
.sub {
  font-size: 12.5px;
  color: var(--v-faint);
}

.item {
  display: flex;
  align-items: baseline;
  gap: 15px;
  padding: 12.5px 0;
  border-bottom: 1px solid var(--v-line-soft);
}
.item:first-child {
  padding-top: 4px;
}

.date {
  width: 40px;
  flex: 0 0 40px;
  font-size: 11.5px;
  color: var(--v-faint);
}

.title {
  font-size: 13.5px;
  color: var(--v-ink-soft);
}

.tag {
  margin-left: auto;
  padding: 2px 7px;
  font-size: 10.5px;
  color: var(--c);
  background: color-mix(in srgb, var(--c) 9%, #fff);
  border-radius: 4px;
}

@media (max-width: 640px) {
  .sec-head {
    flex-wrap: wrap;
    gap: 4px 10px;
  }
  h2 {
    font-size: 17px;
  }
  .item {
    gap: 10px;
    flex-wrap: wrap;
  }
  .title {
    flex: 1 1 auto;
  }
}
</style>
