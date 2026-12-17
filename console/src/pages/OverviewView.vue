<script setup lang="ts">
import { computed } from "vue";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import type { Column } from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import StatusPill from "@shared/components/StatusPill.vue";
import TrendChart from "../components/TrendChart.vue";
import SkeletonView from "../components/SkeletonView.vue";
import { useApi } from "../composables/useApi";
import { sites } from "../config";
import { text } from "../config/text";
import { fmtClock, fmtCount, fmtPct } from "../utils/format";
import type { Monitor, Overview } from "@shared/api";

const { data, loading, error } = useApi<Overview>("/api/overview");

// 顶上那盏灯不能凭站点个数拍，得看探测那边到底通没通
const health = useApi<Monitor>("/api/monitor");

const probe = computed(() => {
  const rows = health.data.value?.rows ?? [];
  const down = rows.filter((r) => r.verdict === "fail").length;
  const known = rows.filter((r) => r.verdict !== "none").length;

  if (!known) return { label: text.overview.probing, tone: "idle" as const };
  if (down > 0) return { label: text.overview.offline(down), tone: "bad" as const };
  return { label: text.overview.online(rows.length), tone: "ok" as const };
});

const columns: Column[] = [
  { key: "host", label: text.overview.table.site, align: "left" },
  { key: "requests", label: text.overview.table.requests },
  { key: "errorRate", label: text.overview.table.errorRate },
  { key: "status", label: text.overview.table.status }
];

const rows = computed(() =>
  (data.value?.sites ?? []).map((r) => {
    // 判状态只看 5xx：扫描器刷出来的 4xx 天天在，拿它判会让好站一直黄着。
    // 一整天没量也别急着说正常
    const s5 = r.requests ? r.errors5xx / r.requests : 0;
    const label: "none" | "ok" | "warn" = !r.requests ? "none" : s5 > 0.003 ? "warn" : "ok";
    // 一整天没量的时候给灰的，不跟着 warn 一起黄
    const tone: "idle" | "ok" | "warn" = label === "none" ? "idle" : label;
    return {
      id: r.id,
      host: sites.find((s) => s.id === r.id)?.host ?? r.id,
      requests: fmtCount(r.requests),
      errorRate: fmtPct(r.errorRate),
      status: tone,
      statusLabel: text.overview.status[label]
    };
  })
);
</script>

<template>
  <SkeletonView v-if="loading" />
  <p v-else-if="error" class="state">{{ text.common.failed }}</p>

  <template v-else-if="data">
    <div class="lead">
      <span class="range">{{ text.overview.range }}</span>
      <StatusPill :label="probe.label" :tone="probe.tone" />
    </div>

    <div class="kpis">
      <KpiCard
        :label="text.overview.kpi.requests"
        :value="fmtCount(data.totals.requests)"
        :note="text.overview.kpi.since(fmtClock(data.at))"
        :delta="text.overview.move(data.totals.moves.requests, text.overview.kpi.vsYesterday)"
        tone="up"
      />
      <KpiCard
        :label="text.overview.kpi.traffic"
        :value="data.totals.traffic"
        :unit="data.totals.trafficUnit"
        :note="text.overview.kpi.noDownload"
        :delta="text.overview.kpi.cacheHit(fmtPct(data.totals.cacheHit, 1))"
        tone="flat"
      />
      <KpiCard
        :label="text.overview.kpi.errorRate"
        :value="(data.totals.errorRate * 100).toFixed(2)"
        :unit="'%'"
        :note="text.overview.kpi.split(fmtPct(data.totals.errorRate5xx), fmtPct(data.totals.errorRate4xx))"
        :delta="text.overview.movePoint(data.totals.moves.errorRate)"
        tone="up"
      />
    </div>

    <BaseCard>
      <div class="head">
        <h2>{{ text.overview.trend.title }}</h2>
        <span class="sub">{{ text.overview.trend.sub }}</span>
        <div class="legend">
          <span v-for="s in sites" :key="s.id">
            <i :style="{ background: `var(--site-${s.id})` }"></i>{{ s.short }}
          </span>
        </div>
      </div>

      <TrendChart :dates="data.dates" :series="data.trend" />

      <DataTable :columns="columns" :rows="rows" class="tbl">
        <template #host="{ row }">
          <span class="cell"> <i :style="{ background: `var(--site-${row.id})` }"></i>{{ row.host }} </span>
        </template>
        <template #status="{ row }">
          <StatusPill :label="String(row.statusLabel)" :tone="row.status" />
        </template>
      </DataTable>
    </BaseCard>
  </template>
</template>

<style scoped>
.state {
  padding: 60px 0;
  font-size: 12.5px;
  color: var(--v-faint);
  text-align: center;
}

.lead {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.range {
  font-size: 12px;
  color: var(--v-muted);
}

.kpis {
  display: grid;
  /* 三格，窄屏自己往下折 */
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 14px;
}
h2 {
  font-size: 13.5px;
  font-weight: 600;
}
.sub {
  font-size: 11.5px;
  color: var(--v-faint);
}
.legend {
  display: flex;
  gap: 14px;
  margin-left: auto;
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
  height: 2px;
  border-radius: 1px;
}

.tbl {
  margin-top: 8px;
}

.cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cell i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}

@media (max-width: 520px) {
  .kpis {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
