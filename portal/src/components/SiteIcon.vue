<script setup lang="ts">
defineProps<{ id: string }>();

// 五个站的图标只有这一处，按 id 取。轮廓统一 24 格、线宽 1.6
const shapes: Record<string, string[]> = {
  blog: ["M4 5h7a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4Z", "M20 5h-7a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h7Z"],
  library: ["M4 4h4v16H4z", "M10 4h4v16h-4z", "m17.2 5.6 3 14"],
  beehive: ["M12 3 4 7v6c0 4.4 3.4 7.4 8 8 4.6-.6 8-3.6 8-8V7Z", "m9.4 12 1.9 1.9L15 10"],
  pdf: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z", "M14 3v5h5", "M8.5 14h7M8.5 17h4"],
  turtle: [
    "M4 8V5.6A1.6 1.6 0 0 1 5.6 4H8M16 4h2.4A1.6 1.6 0 0 1 20 5.6V8M20 16v2.4a1.6 1.6 0 0 1-1.6 1.6H16M8 20H5.6A1.6 1.6 0 0 1 4 18.4V16"
  ]
};
</script>

<template>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path v-for="(d, i) in shapes[id] ?? []" :key="i" :d="d" />
    <circle v-if="id === 'turtle'" cx="12" cy="12" r="2.6" />
  </svg>
</template>

<style scoped>
svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
