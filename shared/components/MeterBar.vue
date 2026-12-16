<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(defineProps<{ value: number; tone?: "brand" | "amber" | "red" }>(), { tone: "brand" });

// 外面传进来的是百分比，越界的直接夹住，别让条子跑出框
const width = computed(() => `${Math.min(100, Math.max(0, props.value))}%`);
</script>

<template>
  <div class="bar" :class="tone"><i :style="{ width }"></i></div>
</template>

<style scoped>
.bar {
  height: 5px;
  border-radius: 3px;
  background: #f0f2f6;
  overflow: hidden;
}
.bar i {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--v-brand);
}
.amber i {
  background: #d9a13c;
}
.red i {
  background: #d4635b;
}
</style>
