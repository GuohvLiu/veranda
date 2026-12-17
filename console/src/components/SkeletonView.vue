<script setup lang="ts">
import { text } from "../config/text";

// 数据没回来之前先占住位置，版式不会跳，也不至于一片白
withDefaults(defineProps<{ kpis?: number; rows?: number }>(), {
  kpis: 3,
  rows: 2
});
</script>

<template>
  <div class="sk" role="status" :aria-label="text.common.loading">
    <div class="bar head"></div>

    <div class="kpis">
      <div v-for="i in kpis" :key="i" class="tile"></div>
    </div>

    <div class="block tall"></div>

    <div class="grid">
      <div v-for="i in rows" :key="i" class="block"></div>
    </div>
  </div>
</template>

<style scoped>
.sk {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar,
.tile,
.block {
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-lg);
  box-shadow: var(--v-shadow);
  position: relative;
  overflow: hidden;
}

/* 一条斜着扫过的亮带，说明在等数据，不是坏了 */
.bar::after,
.tile::after,
.block::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    transparent 20%,
    var(--v-line-soft) 45%,
    transparent 70%
  );
  transform: translateX(-100%);
  animation: sweep 1.4s ease-in-out infinite;
}

.head {
  height: 18px;
  width: 220px;
  border-radius: 6px;
  box-shadow: none;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 14px;
}

.tile {
  height: 92px;
}

.tall {
  height: 320px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.block {
  height: 184px;
}

@keyframes sweep {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
}

/* 系统里设了减少动效就别扫了，静态灰块一样能占位 */
@media (prefers-reduced-motion: reduce) {
  .bar::after,
  .tile::after,
  .block::after {
    animation: none;
    background: var(--v-line-soft);
    opacity: 0.35;
  }
}
</style>
