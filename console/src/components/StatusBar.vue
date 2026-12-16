<script setup lang="ts">
import type { StatusSlice } from "@shared/api";
import { fmtNum } from "../utils/format";

const props = defineProps<{ slices: StatusSlice[]; total: number }>();

const colors: Record<StatusSlice["code"], string> = {
  "2xx": "var(--v-brand)",
  "3xx": "var(--v-gauge-info)",
  "4xx": "var(--v-gauge-warn)",
  "5xx": "var(--v-gauge-danger)"
};

const width = (n: number) => `${(n / props.total) * 100}%`;
</script>

<template>
  <div class="bar">
    <i v-for="s in slices" :key="s.code" :style="{ width: width(s.count), background: colors[s.code] }"></i>
  </div>

  <div class="legend">
    <span v-for="s in slices" :key="s.code">
      <i :style="{ background: colors[s.code] }"></i>
      {{ s.code }} <b class="num">{{ fmtNum(s.count) }}</b>
    </span>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  height: 10px;
  margin: 4px 0 12px;
  border-radius: 5px;
  overflow: hidden;
  background: var(--v-track);
}
.bar i {
  display: block;
  height: 100%;
}

.legend {
  display: flex;
  gap: 18px;
  font-size: 11px;
  color: var(--v-muted);
}
.legend span {
  display: flex;
  align-items: center;
  gap: 5px;
}
.legend i {
  width: 7px;
  height: 7px;
  border-radius: 2px;
}
.legend b {
  margin-left: 2px;
  font-weight: 400;
  color: var(--v-text);
}
</style>
