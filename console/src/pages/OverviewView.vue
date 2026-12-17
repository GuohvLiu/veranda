<script setup lang="ts">
import { computed } from "vue";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import type { Column } from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import MeterBar from "@shared/components/MeterBar.vue";
import StatusPill from "@shared/components/StatusPill.vue";
import TrendChart from "../components/TrendChart.vue";
import { useApi } from "../composables/useApi";
import { sites } from "../config";
import { text } from "../config/text";
import { fmtAgo, fmtClock, fmtCount, fmtPct, fmtWhen } from "../utils/format";
import type { Monitor, Overview, QuotaRow } from "@shared/api";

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

// 分位拿不到就不占一列，让整列都是横杠，看着像坏了
const hasP95 = computed(() => typeof data.value?.totals.p95 === "number");

const columns = computed<Column[]>(() => {
  const cols: Column[] = [
    { key: "host", label: text.overview.table.site, align: "left" },
    { key: "requests", label: text.overview.table.requests },
    { key: "errorRate", label: text.overview.table.errorRate }
  ];
  if (hasP95.value) cols.push({ key: "p95", label: text.overview.table.p95 });
  cols.push({ key: "status", label: text.overview.table.status });
  return cols;
});

const rows = computed(() =>
  (data.value?.sites ?? []).map((r) => {
    // 判状态只看 5xx：扫描器刷出来的 4xx 天天在，拿它判会让好站一直黄着。
    // 分位取不到就当这一项不存在，不参与判定；一整天没量也别急着说正常
    const s5 = r.requests ? r.errors5xx / r.requests : 0;
    const label: "none" | "ok" | "warn" = !r.requests
      ? "none"
      : s5 > 0.003 || (r.p95 ?? 0) > 200
        ? "warn"
        : "ok";
    // 一整天没量的时候给灰的，不跟着 warn 一起黄
    const tone: "idle" | "ok" | "warn" = label === "none" ? "idle" : label;
    return {
      id: r.id,
      host: sites.find((s) => s.id === r.id)?.host ?? r.id,
      requests: fmtCount(r.requests),
      errorRate: fmtPct(r.errorRate),
      p95: r.p95 === null ? "—" : `${r.p95} ${text.common.ms}`,
      status: tone,
      statusLabel: text.overview.status[label]
    };
  })
);

const usedPct = (q: QuotaRow) => (q.limit ? (q.used / q.limit) * 100 : 0);

const barTone = (q: QuotaRow) => (usedPct(q) >= 100 ? "red" : usedPct(q) >= 80 ? "amber" : "brand");
</script>

<template>
  <p v-if="loading" class="state">{{ text.common.loading }}</p>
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
      <KpiCard
        v-if="hasP95"
        :label="text.overview.kpi.p95"
        :value="data.totals.p95 ?? ''"
        :unit="text.common.ms"
        :delta="data.totals.moves.p95 === null ? '' : text.overview.move(data.totals.moves.p95, text.overview.kpi.vsYesterday)"
        tone="flat"
      />
    </div>

    <div class="grid">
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

      <BaseCard>
        <div class="head">
          <h2>{{ text.overview.quota.title }}</h2>
          <span class="sub">{{ text.overview.quota.range }}</span>
        </div>

        <p v-if="!data.quotas.length && !data.forecasts.length" class="empty">
          {{ text.common.empty }}
        </p>
        <template v-else>
          <div v-for="q in data.quotas" :key="q.key" class="quota">
            <div class="q-top">
              <span>{{ text.overview.quota.name(q.key) }}</span>
              <span class="num">{{ fmtCount(q.used) }} / {{ fmtCount(q.limit) }} {{ q.unit }}</span>
            </div>
            <MeterBar :value="usedPct(q)" :tone="barTone(q)" />
          </div>

          <p v-if="data.quotas.length" class="note">{{ text.overview.quota.note }}</p>

          <template v-if="data.forecasts.length">
            <p class="forecast-title">{{ text.overview.quota.forecast }}</p>
            <div v-for="f in data.forecasts" :key="f.key" class="forecast">
              <span>{{ text.overview.quota.name(f.key) }}</span>
              <b :class="f.tone">{{ f.text }}</b>
            </div>
          </template>
        </template>
      </BaseCard>
    </div>

    <div class="grid">
      <BaseCard>
        <div class="head">
          <h2>{{ text.overview.alerts.title }}</h2>
          <span class="sub">{{ text.overview.alerts.sub }}</span>
          <span class="count">{{ text.overview.alerts.count(data.alerts.length) }}</span>
        </div>

        <p v-if="!data.alerts.length" class="empty">{{ text.common.empty }}</p>
        <ul v-else class="alerts">
          <li v-for="(a, i) in data.alerts" :key="i">
            <span class="tag">{{ text.overview.alerts.level[a.level] }}</span>
            <span class="txt">{{ a.text }}</span>
            <span class="at">{{ fmtAgo(a.at) }}</span>
          </li>
        </ul>
      </BaseCard>

      <BaseCard>
        <div class="head">
          <h2>{{ text.overview.releases.title }}</h2>
        </div>

        <p v-if="!data.releases.length" class="empty">{{ text.common.empty }}</p>
        <ul v-else class="releases">
          <li v-for="r in data.releases" :key="r.sha">
            <i :style="{ background: `var(--site-${r.id})` }"></i>
            <div>
              <p>
                <b>{{ r.id }}</b>
                <span class="sha mono">{{ r.sha }}</span>
              </p>
              <p class="meta">{{ fmtWhen(r.at) }} · {{ r.text }}</p>
            </div>
          </li>
        </ul>
      </BaseCard>
    </div>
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
  /* 分位那格取不到时不渲染，列数跟着实际格子走 */
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 16px;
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

.quota {
  margin-bottom: 14px;
}
.q-top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 12px;
}
.q-top span:first-child {
  color: var(--v-text);
}
.q-top .num {
  font-size: 11px;
  color: var(--v-faint);
}

.note {
  margin: 4px 0 14px;
  padding-top: 12px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--v-faint);
  border-top: 1px solid var(--v-line-soft);
}

.forecast-title {
  margin-bottom: 8px;
  font-size: 11.5px;
  color: var(--v-muted);
}
.forecast {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  font-size: 11.5px;
  color: var(--v-body);
}
.forecast b {
  font-weight: 400;
}
.forecast .warn {
  color: var(--v-amber);
}
.forecast .bad {
  color: var(--v-red);
}
.forecast .ok {
  color: var(--v-ok);
}

.count {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-brand);
}

.alerts {
  list-style: none;
}
.alerts li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  font-size: 12px;
  border-top: 1px solid var(--v-line-soft);
}
.alerts li:first-child {
  border-top: 0;
}
.tag {
  flex: none;
  padding: 2px 7px;
  font-size: 10.5px;
  color: var(--v-amber);
  background: var(--v-amber-bg);
  border-radius: 4px;
}
.txt {
  color: var(--v-text);
}
.at {
  margin-left: auto;
  flex: none;
  font-size: 11px;
  color: var(--v-faint);
}

.releases {
  list-style: none;
}
.releases li {
  display: flex;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px solid var(--v-line-soft);
}
.releases li:first-child {
  border-top: 0;
}
.releases > li > i {
  flex: none;
  width: 5px;
  height: 5px;
  margin-top: 6px;
  border-radius: 50%;
}
.releases b {
  font-size: 12px;
  font-weight: 500;
}
.sha {
  margin-left: 6px;
  font-size: 10.5px;
  color: var(--v-faint);
}
.meta {
  margin-top: 3px;
  font-size: 11px;
  color: var(--v-muted);
}
@media (max-width: 959px) {
  .grid {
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
