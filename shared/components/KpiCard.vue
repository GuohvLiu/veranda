<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    unit?: string;
    delta?: string;
    tone?: "up" | "down" | "flat";
    note?: string;
  }>(),
  { tone: "flat" }
);
</script>

<template>
  <div class="kpi">
    <div class="t">
      {{ label }}
      <span v-if="note">{{ note }}</span>
    </div>
    <div class="v num">
      {{ value }}<small v-if="unit">{{ unit }}</small>
    </div>
    <div v-if="delta" class="d" :class="tone">{{ delta }}</div>
  </div>
</template>

<style scoped>
.kpi {
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius);
  padding: 16px 18px 14px;
}
.t {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--v-muted);
}
.t span {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--v-faint-2);
}
.v {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-top: 9px;
  font-size: 27px;
  font-weight: 600;
  letter-spacing: -0.6px;
}
.v small {
  font-size: 12px;
  font-weight: 400;
  color: var(--v-faint);
  letter-spacing: 0;
}
.d {
  margin-top: 7px;
  font-size: 11px;
  color: var(--v-faint);
}
.d.up {
  color: var(--v-ok);
}
.d.down {
  color: var(--v-red);
}
</style>
