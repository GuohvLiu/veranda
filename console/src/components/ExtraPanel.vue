<script setup lang="ts">
import BaseCard from "@shared/components/BaseCard.vue";
import MeterBar from "@shared/components/MeterBar.vue";
import type { ExtraBlock } from "@shared/api";

defineProps<{ block: ExtraBlock }>();

const pct = (v: number, max: number) => (max ? (v / max) * 100 : 0);
</script>

<template>
  <BaseCard>
    <div class="head">
      <h2>{{ block.title }}</h2>
      <span v-if="block.hint" class="sub">{{ block.hint }}</span>
      <a v-if="block.link" class="link" :href="block.link.href" target="_blank" rel="noreferrer">
        {{ block.link.label }}
      </a>
    </div>

    <div v-if="block.stats" class="stats">
      <div v-for="s in block.stats" :key="s.label" class="stat">
        <b class="num">{{ s.value }}</b>
        <span>{{ s.label }}</span>
        <em v-if="s.note">{{ s.note }}</em>
      </div>
    </div>

    <div v-for="m in block.meters" :key="m.label" class="meter">
      <div class="m-top">
        <span>{{ m.label }}</span>
        <span class="num">{{ m.text }}</span>
      </div>
      <MeterBar :value="pct(m.value, m.max)" :tone="m.tone ?? 'brand'" />
    </div>

    <div v-for="r in block.rows" :key="r.label" class="row">
      <span>{{ r.label }}</span>
      <b>{{ r.value }}</b>
    </div>

    <p v-if="block.note" class="note">{{ block.note }}</p>
  </BaseCard>
</template>

<style scoped>
.head {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-bottom: 12px;
}
h2 {
  font-size: 13px;
  font-weight: 600;
}
.sub {
  font-size: 10.5px;
  color: var(--v-faint);
}
.link {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-brand);
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.stat {
  padding: 10px 9px;
  background: var(--v-bg);
  border-radius: var(--v-radius-sm);
}
.stat b {
  display: block;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.4px;
}
.stat span {
  display: block;
  margin-top: 2px;
  font-size: 10px;
  color: var(--v-muted);
}
.stat em {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  font-style: normal;
  color: var(--v-faint);
}

.meter {
  margin-bottom: 12px;
}
.m-top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 11.5px;
  color: var(--v-text);
}
.m-top span:last-child {
  font-size: 10.5px;
  color: var(--v-faint);
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 7px 0;
  font-size: 11.5px;
  border-top: 1px solid var(--v-line-soft);
}
.row b {
  font-weight: 400;
  color: var(--v-text);
}

.note {
  margin-top: 10px;
  padding-top: 10px;
  font-size: 10.5px;
  line-height: 1.7;
  color: var(--v-faint);
  border-top: 1px solid var(--v-line-soft);
}
@media (max-width: 520px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
