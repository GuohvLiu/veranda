<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import type { Column } from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import BarPairChart from "../components/BarPairChart.vue";
import SkeletonView from "../components/SkeletonView.vue";
import StatusBar from "../components/StatusBar.vue";
import { useApi } from "../composables/useApi";
import { text } from "../config/text";
import { fmtNum, fmtPct } from "../utils/format";
import type { PathRow, SiteDetail } from "@shared/api";

const route = useRoute();
const { data, loading, error } = useApi<SiteDetail>(`/api/sites/${String(route.params.id)}`);

const columns: Column[] = [
  { key: "path", label: text.site.status.path, align: "left", mono: true },
  { key: "requests", label: text.site.status.requests }
];

const rows = computed(() =>
  (data.value?.paths ?? []).map((p: PathRow) => ({
    path: p.path,
    requests: fmtNum(p.requests)
  }))
);

const total = computed(() => data.value?.status.reduce((sum, s) => sum + s.count, 0) ?? 0);

// 可用率是四个 9 这种数，两位小数才看得出差别
const avail = computed(() => ((data.value?.kpi.availability ?? 0) * 100).toFixed(2));
</script>

<template>
  <SkeletonView v-if="loading" :rows="1" />
  <p v-else-if="error" class="state">{{ text.common.failed }}</p>

  <template v-else-if="data">
    <div class="kpis">
      <KpiCard
        :label="text.site.kpi.requests"
        :value="fmtNum(data.kpi.requests)"
        :delta="text.site.kpi.move(data.kpi.move)"
        tone="up"
      />
      <KpiCard
        :label="text.site.kpi.errorRate"
        :value="(data.kpi.errorRate * 100).toFixed(2)"
        :unit="'%'"
        :delta="text.site.kpi.errors(data.kpi.errors, data.kpi.errors5xx)"
      />
      <KpiCard
        :label="text.site.kpi.availability"
        :value="avail"
        :unit="'%'"
        :delta="text.site.kpi.lowDay(fmtPct(data.kpi.lowDay))"
      />
    </div>

    <BaseCard>
      <div class="head">
        <h2>{{ text.site.chart.title }}</h2>
        <span class="sub">{{ text.site.chart.sub }}</span>
        <div class="legend">
          <span><i class="k-req"></i>{{ text.site.chart.requests }}</span>
          <span><i class="k-err"></i>{{ text.site.chart.errors }}</span>
        </div>
      </div>
      <BarPairChart :days="data.week" />
    </BaseCard>

    <BaseCard>
      <div class="head">
        <h2>{{ text.site.status.title }}</h2>
        <span class="sub">{{ text.site.status.sub }}</span>
        <span class="total num">{{ text.site.status.total(fmtNum(total)) }}</span>
      </div>

      <StatusBar :slices="data.status" :total="total" />

      <DataTable :columns="columns" :rows="rows" class="tbl" />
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
  margin-bottom: 12px;
}
h2 {
  font-size: 13.5px;
  font-weight: 600;
}
.sub {
  font-size: 11.5px;
  color: var(--v-faint);
}
.total {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-muted);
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
  width: 8px;
  height: 8px;
  border-radius: 2px;
}
.k-req {
  background: var(--v-brand-soft);
}
.k-err {
  background: var(--v-brand);
}

.tbl {
  margin-top: 6px;
}

@media (max-width: 520px) {
  .kpis {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
