<script setup lang="ts">
import { computed } from "vue";
import MeterBar from "@shared/components/MeterBar.vue";
import { text } from "../config/text";

const props = defineProps<{
  label: string;
  usedText: string | null;
  limitText: string | null;
  ratio: number | null;
  note: string;
}>();

// 超限之后条子钉在满格，红着比溢出去好看
const width = computed(() => (props.ratio === null ? 0 : Math.min(100, props.ratio * 100)));
const tone = computed<"brand" | "amber" | "red">(() => {
  if (props.ratio === null) return "brand";
  if (props.ratio >= 1) return "red";
  if (props.ratio >= 0.8) return "amber";
  return "brand";
});
</script>

<template>
  <div class="q">
    <div class="t">
      {{ label }}
      <span v-if="limitText">{{ text.cloudflare.cards.limit(limitText) }}</span>
    </div>
    <div class="v num">
      {{ usedText ?? "—" }}<small v-if="!usedText">{{ text.cloudflare.cards.failed }}</small>
    </div>
    <MeterBar :value="width" :tone="tone" />
    <p class="n">{{ note }}</p>
  </div>
</template>

<style scoped>
.q {
  padding: 16px 18px 14px;
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius);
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
  gap: 6px;
  margin: 9px 0 10px;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.6px;
}
.v small {
  font-size: 11px;
  font-weight: 400;
  color: var(--v-faint);
  letter-spacing: 0;
}
.n {
  margin-top: 10px;
  font-size: 10.5px;
  color: var(--v-faint);
}
</style>
