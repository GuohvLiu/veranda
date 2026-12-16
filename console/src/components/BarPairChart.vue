<script setup lang="ts">
import type { DayPair } from "@shared/api";

const props = defineProps<{ days: DayPair[] }>();

const maxRequests = Math.max(...props.days.map((d) => d.requests), 1);
const maxErrors = Math.max(...props.days.map((d) => d.errors), 1);

// 错误柱换自己的刻度，共用刻度的话它只有半像素高，看不出波动
const errHeight = (n: number) => `${6 + (n / maxErrors) * 18}px`;
</script>

<template>
  <div class="chart">
    <div v-for="d in days" :key="d.date" class="col">
      <div class="bars">
        <i class="req" :style="{ height: `${(d.requests / maxRequests) * 132}px` }"></i>
        <i class="err" :style="{ height: errHeight(d.errors) }"></i>
      </div>
      <span>{{ d.date }}</span>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  align-items: flex-end;
  height: 190px;
  padding-top: 12px;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
.bars {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 140px;
}
.req {
  width: 20px;
  background: var(--v-brand-soft);
  border-radius: 2px 2px 0 0;
}
.err {
  width: 8px;
  background: var(--v-brand);
  border-radius: 2px 2px 0 0;
}
.col span {
  font-size: 10px;
  color: var(--v-faint);
}
</style>
