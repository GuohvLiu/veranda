<script setup lang="ts">
import { computed } from "vue";
import { fmtAxis } from "../utils/format";

const props = withDefaults(
  defineProps<{
    dates: string[];
    series: { id: string; values: number[] }[];
    height?: number;
  }>(),
  { height: 220 }
);

// 纵轴顶到整刻度，四条线共用一个尺度，比较才立得住
const top = computed(() => {
  const peak = Math.max(...props.series.flatMap((s) => s.values), 1);
  const unit = Math.pow(10, Math.floor(Math.log10(peak / 4)));
  return Math.ceil(peak / 4 / unit) * unit * 4;
});

// 归一化到 0–100 的视口里画，横竖都不留死边
const yOf = (v: number) => 94 - (v / top.value) * 88;

const lines = computed(() =>
  props.series.map((s) => ({
    id: s.id,
    points: s.values
      .map((v, i) => `${(2 + (i / Math.max(1, props.dates.length - 1)) * 96).toFixed(2)},${yOf(v).toFixed(2)}`)
      .join(" ")
  }))
);

const ticks = computed(() => [1, 0.75, 0.5, 0.25, 0].map((k) => top.value * k));
</script>

<template>
  <div class="chart" :style="{ height: `${height}px` }">
    <div class="y">
      <span v-for="t in ticks" :key="t">{{ fmtAxis(t) }}</span>
    </div>

    <div class="plot">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <line
          v-for="k in [6, 28, 50, 72, 94]"
          :key="k"
          x1="0"
          x2="100"
          :y1="k"
          :y2="k"
          vector-effect="non-scaling-stroke"
        />
        <polyline
          v-for="l in lines"
          :key="l.id"
          :points="l.points"
          fill="none"
          :stroke="`var(--site-${l.id})`"
          stroke-width="1.6"
          stroke-linejoin="round"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </div>
  </div>

  <div class="x">
    <span v-for="d in dates" :key="d">{{ d }}</span>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  gap: 10px;
}
.y {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 30px;
  font-size: 10.5px;
  color: var(--v-faint);
  text-align: right;
}
.plot {
  flex: 1;
  min-width: 0;
}
.plot svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
line {
  stroke: var(--v-line-soft);
  stroke-width: 1;
}
.x {
  display: flex;
  justify-content: space-between;
  margin: 8px 0 0 40px;
  font-size: 10.5px;
  color: var(--v-faint);
}
</style>
