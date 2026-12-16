<script setup lang="ts">
withDefaults(defineProps<{ span?: number; flush?: boolean }>(), {
  span: 2,
  flush: false
});
</script>

<template>
  <section class="card" :class="{ flush }" :style="{ gridColumn: `span ${span}` }">
    <slot />
  </section>
</template>

<style scoped>
.card {
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-lg);
  padding: 21px 21px 16px;
  display: flex;
  flex-direction: column;
  min-height: 164px;
  box-shadow: var(--v-shadow);
}

/* 表格、图表这种要自己撑满的，别让内边距挡着 */
.card.flush {
  padding: 0;
}
</style>
