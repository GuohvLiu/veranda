<script setup lang="ts">
import BaseCard from "@shared/components/BaseCard.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import StatusPill from "@shared/components/StatusPill.vue";
import MeterBar from "@shared/components/MeterBar.vue";
import DataTable from "@shared/components/DataTable.vue";
import SparkLine from "@shared/components/SparkLine.vue";
import { sites } from "../config";
import { text } from "../config/text";

const t = text.dev;

const columns = [
  { key: "host", label: t.columns.host, align: "left" as const },
  { key: "visits", label: t.columns.visits, mono: true },
  { key: "status", label: "", align: "right" as const }
];

const rows = [
  { host: "library.guohv.com", visits: "12,480", status: t.rows.ok },
  { host: "beehive.guohv.com", visits: "3,092", status: t.rows.warn },
  { host: "turtle.guohv.com", visits: "876", status: t.rows.bad }
];

const trend = [8, 12, 9, 16, 14, 21, 18, 24, 20, 27];
</script>

<template>
  <main class="preview">
    <h1 class="num">{{ t.title }}</h1>

    <h2>{{ t.siteColors }}</h2>
    <div class="swatches">
      <div v-for="s in sites" :key="s.id" class="swatch">
        <i :style="{ background: `var(--site-${s.id})` }"></i>
        <span class="mono">{{ s.id }}</span>
      </div>
    </div>

    <h2>{{ t.cards }}</h2>
    <div class="grid">
      <BaseCard :span="2">
        <h3>{{ t.cards }}</h3>
        <p class="body">span 2</p>
      </BaseCard>
      <BaseCard :span="3">
        <h3>{{ t.cards }}</h3>
        <p class="body">span 3</p>
      </BaseCard>
    </div>

    <h2>{{ t.kpis }}</h2>
    <div class="kpis">
      <KpiCard label="Requests" value="48,120" unit="次" delta="+6.2%" tone="up" note="24h" />
      <KpiCard label="Bandwidth" value="3.4" unit="GB" delta="−1.1%" tone="down" note="24h" />
      <KpiCard label="Errors" value="12" delta="持平" tone="flat" note="24h" />
      <KpiCard label="TTFB" value="182" unit="ms" delta="−14ms" tone="up" note="p50" />
    </div>

    <h2>{{ t.pills }}</h2>
    <div class="line">
      <StatusPill :label="t.rows.ok" tone="ok" />
      <StatusPill :label="t.rows.warn" tone="warn" />
      <StatusPill :label="t.rows.bad" tone="bad" />
      <StatusPill label="—" tone="idle" />
    </div>

    <h2>{{ t.bars }}</h2>
    <div class="bars">
      <MeterBar :value="32" />
      <MeterBar :value="71" tone="amber" />
      <MeterBar :value="94" tone="red" />
    </div>

    <h2>{{ t.table }}</h2>
    <BaseCard :span="6" flush>
      <DataTable :columns="columns" :rows="rows">
        <template #status="{ row }">
          <StatusPill :label="String(row.status)" tone="ok" />
        </template>
      </DataTable>
    </BaseCard>

    <h2>{{ t.spark }}</h2>
    <SparkLine :data="trend" :width="240" :height="44" />
  </main>
</template>

<style scoped>
.preview {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px 32px 80px;
}
h1 {
  font-size: 19px;
  margin-bottom: 28px;
}
h2 {
  font-size: 12px;
  font-weight: 400;
  color: var(--v-faint);
  letter-spacing: 1.2px;
  margin: 34px 0 12px;
}
.swatches {
  display: flex;
  gap: 18px;
}
.swatch {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: var(--v-muted);
}
.swatch i {
  width: 14px;
  height: 14px;
  border-radius: 4px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
.line {
  display: flex;
  gap: 10px;
}
.bars {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 420px;
}
.body {
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--v-body);
}
</style>
