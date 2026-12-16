<script setup lang="ts">
import { text } from "../config/text";
</script>

<template>
  <section class="miss">
    <p>{{ text.console.missing }}</p>
    <RouterLink to="/">{{ text.console.backOverview }}</RouterLink>
  </section>
</template>

<style scoped>
.miss {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 0;
}
p {
  font-size: 14px;
  color: var(--v-muted);
}
a {
  font-size: 13px;
  color: var(--v-brand);
}
</style>
