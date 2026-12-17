<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import type { Column } from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import BarPairChart from "../components/BarPairChart.vue";
import ExtraPanel from "../components/ExtraPanel.vue";
import StatusBar from "../components/StatusBar.vue";
import { useApi } from "../composables/useApi";
import { text } from "../config/text";
import { fmtDay, fmtNum, fmtPct } from "../utils/format";
import type { PathRow, SiteDetail } from "@shared/api";

const route = useRoute();
const { data, loading, error } = useApi<SiteDetail>(`/api/sites/${String(route.params.id)}`);

const hasP95 = computed(() => typeof data.value?.kpi.p95 === "number");

const columns = computed<Column[]>(() => {
  const cols: Column[] = [
    { key: "path", label: text.site.status.path, align: "left", mono: true },
    { key: "requests", label: text.site.status.requests },
    { key: "errors", label: text.site.status.errors }
  ];
  if (hasP95.value) cols.push({ key: "p95", label: text.site.status.p95 });
  return cols;
});

const rows = computed(() =>
  (data.value?.paths ?? []).map((p: PathRow) => ({
    path: p.path,
    requests: fmtNum(p.requests),
    // 路径级的错误数和分位都拿不到，横杠比 0 老实
    errors: p.errors === null ? "—" : fmtNum(p.errors),
    p95: p.p95 === null ? "—" : `${p.p95} ${text.common.ms}`
  }))
);

const total = computed(() => data.value?.status.reduce((sum, s) => sum + s.count, 0) ?? 0);

// 可用率是四个 9 这种数，两位小数才看得出差别
const avail = computed(() => ((data.value?.kpi.availability ?? 0) * 100).toFixed(2));
</script>

<template>
  <p v-if="loading" class="state">{{ text.common.loading }}</p>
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
        v-if="hasP95"
        :label="text.site.kpi.p95"
        :value="data.kpi.p95 ?? ''"
        :unit="text.common.ms"
      />
      <KpiCard
        :label="text.site.kpi.availability"
        :value="avail"
        :unit="'%'"
        :delta="text.site.kpi.lowDay(fmtPct(data.kpi.lowDay))"
      />
    </div>

    <div class="cols">
      <div class="lcol">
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
      </div>

      <div class="rcol">
        <ExtraPanel v-for="b in data.extras" :key="b.key" :block="b" />

        <BaseCard v-if="!data.extras.length">
          <div class="head">
            <h2>{{ text.site.extras.title }}</h2>
            <span class="sub">{{ text.site.extras.sub }}</span>
          </div>
          <p class="empty">{{ text.common.empty }}</p>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ text.site.releases.title }}</h2>
          </div>
          <p v-if="!data.releases.length" class="empty">{{ text.common.empty }}</p>
          <ul v-else class="rels">
            <li v-for="r in data.releases" :key="r.sha">
              <p class="top">
                <b class="mono">{{ r.sha }}</b>
                <span class="st" :class="r.state">
                  {{ r.state === "ok" ? text.site.releases.ok : text.site.releases.rollback }}
                </span>
                <span class="sec num">{{ text.site.releases.seconds(r.seconds) }}</span>
              </p>
              <p class="meta">{{ fmtDay(r.at) }} · {{ r.text }}</p>
            </li>
          </ul>
        </BaseCard>
      </div>
    </div>

    <BaseCard class="full">
      <div class="head">
        <h2>{{ text.site.incidents.title }}</h2>
        <span class="sub">{{ text.site.incidents.sub }}</span>
        <span class="count">{{ text.site.incidents.count(data.incidents.length) }}</span>
      </div>

      <p v-if="!data.incidents.length" class="empty">{{ text.common.empty }}</p>
      <ul v-else class="incs">
        <li v-for="(it, i) in data.incidents" :key="i">
          <span class="date num">{{ fmtDay(it.at) }}</span>
          <i :class="it.tone"></i>
          <span class="txt">{{ it.text }}</span>
        </li>
      </ul>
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

.empty {
  padding: 18px 0;
  font-size: 11.5px;
  color: var(--v-faint);
  text-align: center;
}

.kpis {
  display: grid;
  /* 分位那格取不到时不渲染，列数跟着实际格子走 */
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 16px;
  align-items: start;
  margin-bottom: 16px;
}
.lcol,
.rcol {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.full {
  grid-column: 1 / -1;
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
.count {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-brand);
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

.rels {
  list-style: none;
}
.rels li {
  padding: 9px 0;
  border-top: 1px solid var(--v-line-soft);
}
.rels li:first-child {
  border-top: 0;
  padding-top: 0;
}
.top {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}
.top b {
  font-weight: 400;
  color: var(--v-ink);
}
.st {
  font-size: 10px;
}
.st.ok {
  color: var(--v-ok);
}
.st.rollback {
  color: var(--v-amber);
}
.sec {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--v-faint);
}
.meta {
  margin-top: 3px;
  font-size: 10.5px;
  color: var(--v-muted);
}

.incs {
  list-style: none;
}
.incs li {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 10px 0;
  font-size: 12px;
  border-top: 1px solid var(--v-line-soft);
}
.incs li:first-child {
  border-top: 0;
  padding-top: 0;
}
.date {
  flex: none;
  font-size: 11px;
  color: var(--v-faint);
}
.incs i {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.incs i.warn {
  background: var(--v-amber);
}
.incs i.bad {
  background: var(--v-red);
}
.txt {
  color: var(--v-text);
  line-height: 1.7;
}
@media (max-width: 959px) {
  .cols {
    grid-template-columns: minmax(0, 1fr);
  }
  .kpis {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .kpis {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
