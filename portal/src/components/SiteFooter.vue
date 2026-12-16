<script setup lang="ts">
import { site } from "../config";
import { text } from "../config/text";

const t = text.portal.footer;
const year = new Date().getFullYear();
</script>

<template>
  <footer>
    <span>{{ t.copyright(year) }}</span>
    <span class="sep"></span>
    <span>{{ t.contact }}</span>
    <span class="sep"></span>
    <a :href="site.repo" target="_blank" rel="noreferrer">{{ t.github }}</a>
    <span class="right">{{ t.running }}</span>
  </footer>
</template>

<style scoped>
footer {
  display: flex;
  align-items: center;
  margin-top: 36px;
  padding: 22px 68px;
  font-size: 11.5px;
  color: var(--v-faint);
  border-top: 1px solid var(--v-line);
}
.sep {
  width: 1px;
  height: 12px;
  margin: 0 13px;
  background: var(--v-line);
}
a:hover {
  color: var(--v-brand);
}
.right {
  margin-left: auto;
}
</style>
