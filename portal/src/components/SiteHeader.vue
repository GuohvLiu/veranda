<script setup lang="ts">
import { site, sites } from "../config";
import { text } from "../config/text";
</script>

<template>
  <header>
    <a class="brand" href="/">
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
      <span class="suffix">{{ site.wordmarkSuffix }}</span>
    </a>

    <nav>
      <a
        v-for="s in sites"
        :key="s.id"
        :href="`https://${s.host}`"
        target="_blank"
        rel="noreferrer"
        >{{ s.short }}</a
      >
      <span class="sep"></span>
      <a class="admin" :href="site.consolePath" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24">
          <rect x="4" y="10" width="16" height="10" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
        {{ text.portal.nav.admin }}
      </a>
    </nav>
  </header>
</template>

<style scoped>
header {
  display: flex;
  align-items: center;
  height: 74px;
  padding: 0 68px;
  background: var(--v-surface);
  border-bottom: 1px solid var(--v-line);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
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
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2.8px;
}
.suffix {
  margin-left: 3px;
  font-size: 11px;
  color: var(--v-faint);
  letter-spacing: 1.6px;
}

nav {
  display: flex;
  align-items: center;
  gap: 32px;
  margin-left: auto;
}
nav a {
  font-size: 13.5px;
  color: var(--v-text-soft);
}
nav a:hover {
  color: var(--v-brand);
}
.sep {
  width: 1px;
  height: 16px;
  background: var(--v-line);
}

.admin {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  font-size: 12.5px;
  color: var(--v-text-btn);
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: 7px;
}
.admin svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: var(--v-muted-soft-2);
  stroke-width: 1.7;
}
</style>
