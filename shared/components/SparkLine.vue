<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    data: number[];
    width?: number;
    height?: number;
    tone?: string;
  }>(),
  { width: 160, height: 34, tone: "var(--v-brand)" }
);

// 把一串数压进视口：上下各留 2px，最高点顶到边、最低点贴底
const points = computed(() => {
  const { data, width, height } = props;
  if (data.length < 2) return "";

  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);

  return data
    .map((v, i) => {
      const x = (i * stepX).toFixed(1);
      const y = (height - ((v - min) / span) * (height - 4) - 2).toFixed(1);
      return `${x},${y}`;
    })
    .join(" ");
});
</script>

<template>
  <svg class="spark" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" preserveAspectRatio="none">
    <polyline
      :points="points"
      fill="none"
      :stroke="tone"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.spark {
  display: block;
}
</style>
