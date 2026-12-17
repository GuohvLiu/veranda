<script setup lang="ts">
import { text } from "../config/text";
import type { Repo } from "../content";

defineProps<{ repos: Repo[] }>();

const t = text.portal.repos;
</script>

<template>
  <div>
    <div class="sec-head">
      <h2>{{ t.title }}</h2>
      <span class="sub">{{ t.sub }}</span>
    </div>

    <a
      v-for="r in repos"
      :key="r.name"
      class="repo"
      :href="`https://github.com/${r.name.replace(/\s/g, '')}`"
      target="_blank"
      rel="noreferrer"
    >
      <div class="n">
        {{ r.name }}
        <em>{{ r.state === "public" ? t.isPublic : t.soon }}</em>
      </div>
      <div class="d">{{ r.desc }}</div>
      <div class="m">
        <i :style="{ background: r.langColor }"></i>{{ r.lang }}
        <span class="up">
          {{ r.state === "public" ? t.submitted(r.updated) : t.soon }}
        </span>
      </div>
    </a>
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

.repo {
  display: block;
  padding: 13px 0;
  border-bottom: 1px solid var(--v-line-soft);
}
.repo:first-of-type {
  padding-top: 4px;
}
.repo:hover .n {
  color: var(--v-brand);
}

.n {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--v-ink-soft);
}
.n em {
  padding: 1px 5px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--v-muted-2);
  border: 1px solid var(--v-line-3);
  border-radius: 3px;
}

.d {
  margin-top: 5px;
  font-size: 12.5px;
  color: var(--v-body);
}

.m {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 11px;
  color: var(--v-faint);
}
.m i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.up {
  margin-left: 10px;
}

@media (max-width: 640px) {
  .sec-head {
    flex-wrap: wrap;
    gap: 4px 10px;
  }
  h2 {
    font-size: 17px;
  }
  .repo {
    padding: 12px 0;
  }
  .d {
    font-size: 12px;
    line-height: 1.75;
  }
}
</style>
