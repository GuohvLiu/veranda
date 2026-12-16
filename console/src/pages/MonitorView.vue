<script setup lang="ts">
import { computed, ref } from "vue";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import StatusPill from "@shared/components/StatusPill.vue";
import type { Monitor } from "@shared/api";
import { useApi } from "../composables/useApi";
import { site } from "../config";
import { text } from "../config/text";
import { fmtClock, fmtWhen } from "../utils/format";

const { data, loading, error, reload } = useApi<Monitor>("/api/monitor");

const t = text.monitor;
const PROBE_TIMEOUT = 20000;

const probing = ref(false);
const tip = ref("");

// 探一轮要挨个发请求，最慢那个卡十秒，别用默认的八秒
async function probe() {
  probing.value = true;
  tip.value = "";
  try {
    const res = await fetch("/api/monitor/probe", {
      method: "POST",
      signal: AbortSignal.timeout(PROBE_TIMEOUT)
    });
    if (!res.ok) throw new Error(String(res.status));
    const out = (await res.json()) as { skipped: boolean };
    tip.value = out.skipped ? t.skipped : t.done;
    await reload();
  } catch {
    tip.value = text.common.failed;
  } finally {
    probing.value = false;
  }
}

const rows = computed(() => data.value?.rows ?? []);

const hostOf = (id: string) => rows.value.find((r) => r.id === id)?.host ?? id;

// 时间轴每四小时打一个点，跟 48 格对得上
const ticks = computed(() => (rows.value[0]?.cells ?? []).filter((_, i) => i % 8 === 0));

const avgNote = computed(() => {
  const k = data.value?.kpi;
  if (!k) return "";
  if (!k.peakId) return t.kpi.avgOnly;
  // 样本还少的时候去尾和不去的数一样，就别提去尾了
  return k.trimmedMs === k.avgMs
    ? t.kpi.avgPeak(hostOf(k.peakId))
    : t.kpi.avgNote(hostOf(k.peakId), k.trimmedMs);
});

const openNote = computed(() => {
  const k = data.value?.kpi;
  if (!k) return "";
  return k.openAt ? t.kpi.openAt(fmtWhen(k.openAt)) : t.kpi.openNone;
});

const columns = [
  { key: "host", label: t.detail.site, align: "left" as const },
  { key: "status", label: t.detail.status },
  { key: "ms", label: t.detail.ms },
  { key: "cert", label: t.detail.cert },
  { key: "fail", label: t.detail.fail },
  { key: "verdict", label: t.detail.verdict }
];

const pillTone = { ok: "ok", slow: "warn", fail: "bad", none: "idle" } as const;

const detail = computed(() =>
  rows.value.map((r) => ({
    id: r.id,
    host: r.host,
    status: r.status === null ? t.detail.none : String(r.status),
    ms: r.ms === null ? "—" : `${r.ms} ${text.common.ms}`,
    cert: r.certDays === null ? "—" : t.detail.days(r.certDays),
    fail: r.fail,
    verdict: t.verdict[r.verdict],
    verdictTone: pillTone[r.verdict]
  }))
);

// 条子按刻度画，超出去截在满格。平常是 400 毫秒，
// 遇上整片都慢的时候就按最慢的那个放大，免得全都顶到边分不出高下
const MIN_SCALE = 400;
const scaleMs = computed(() => {
  const worst = (data.value?.spread ?? []).reduce((m, s) => Math.max(m, s.p95), 0);
  return Math.max(MIN_SCALE, Math.ceil(worst / 100) * 100);
});

const spread = computed(() =>
  (data.value?.spread ?? []).map((s) => ({
    id: s.id,
    host: hostOf(s.id),
    read: s.p50 ? `${s.p50} / ${s.p95}` : "—",
    w50: Math.min(100, (s.p50 / scaleMs.value) * 100),
    w95: Math.min(100, (s.p95 / scaleMs.value) * 100)
  }))
);

const cellTip = (at: string, ms: number | null) =>
  ms === null ? fmtClock(at) : `${fmtClock(at)} · ${ms} ${text.common.ms}`;
</script>

<template>
  <p v-if="loading" class="state">{{ text.common.loading }}</p>
  <p v-else-if="error" class="state">{{ text.common.failed }}</p>

  <template v-else-if="data">
    <div class="lead">
      <span class="range">{{ t.lead }}</span>
      <div class="acts">
        <span class="who">{{ t.notify(site.account) }}</span>
        <el-button size="small" :loading="probing" @click="probe">{{ t.refresh }}</el-button>
      </div>
    </div>
    <p v-if="tip" class="tip">{{ tip }}</p>

    <div class="kpis">
      <KpiCard
        :label="t.kpi.availability"
        :value="data.kpi.total ? data.kpi.availability.toFixed(2) : '—'"
        :unit="data.kpi.total ? '%' : ''"
        :delta="t.kpi.failed(data.kpi.failed, data.kpi.total)"
      />
      <KpiCard
        :label="t.kpi.avg"
        :value="data.kpi.avgMs"
        :unit="text.common.ms"
        :delta="avgNote"
      />
      <KpiCard
        :label="t.kpi.today"
        :value="data.kpi.today"
        :delta="t.kpi.todayNote(rows.length, data.kpi.rounds)"
      />
      <KpiCard
        :label="t.kpi.open"
        :value="data.kpi.open"
        :delta="openNote"
        :tone="data.kpi.open ? 'down' : 'flat'"
      />
    </div>

    <div class="grid">
      <div class="stack">
        <BaseCard>
          <div class="head">
            <h2>{{ t.cells.title }}</h2>
            <span class="sub">{{ t.cells.sub }}</span>
            <div class="legend">
              <span v-for="key in ['ok', 'slow', 'fail', 'none']" :key="key">
                <i :class="key"></i>{{ t.cells.legend[key] }}
              </span>
            </div>
          </div>

          <div class="matrix">
            <div v-for="r in rows" :key="r.id" class="mrow">
              <span class="mname">{{ r.host }}</span>
              <div class="cells">
                <i
                  v-for="c in r.cells"
                  :key="c.at"
                  :class="c.tone"
                  :title="cellTip(c.at, c.ms)"
                ></i>
              </div>
              <span class="mnum num">{{ r.ms === null ? "—" : `${r.ms} ${text.common.ms}` }}</span>
              <span class="mup num">{{ r.uptime === null ? "—" : `${r.uptime}%` }}</span>
            </div>

            <div class="mrow axisrow">
              <span></span>
              <div class="axis">
                <span v-for="c in ticks" :key="c.at">{{ fmtClock(c.at) }}</span>
              </div>
              <span></span>
              <span></span>
            </div>
          </div>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ t.spread.title }}</h2>
            <span class="sub">{{ t.spread.sub }}</span>
            <span class="scale">{{ t.spread.scale(scaleMs) }}</span>
          </div>

          <div v-for="s in spread" :key="s.id" class="srow">
            <span class="sname">{{ s.host }}</span>
            <div class="bar">
              <i class="p95" :style="{ width: `${s.w95}%` }"></i>
              <i class="p50" :style="{ width: `${s.w50}%` }"></i>
            </div>
            <span class="sval num">{{ s.read }}</span>
          </div>
        </BaseCard>

        <BaseCard flush>
          <div class="head padded">
            <h2>{{ t.detail.title }}</h2>
            <span class="sub">{{ t.detail.sub }}</span>
          </div>

          <DataTable :columns="columns" :rows="detail">
            <template #host="{ row }">
              <span class="cell">
                <i :style="{ background: `var(--site-${row.id})` }"></i>{{ row.host }}
              </span>
            </template>
            <template #verdict="{ row }">
              <StatusPill
                :label="String(row.verdict)"
                :tone="row.verdictTone as 'ok' | 'warn' | 'bad' | 'idle'"
              />
            </template>
          </DataTable>
        </BaseCard>
      </div>

      <div class="stack">
        <BaseCard>
          <div class="head">
            <h2>{{ t.rules.title }}</h2>
            <span class="sub">{{ t.rules.sub }}</span>
          </div>

          <ul class="rules">
            <li v-for="(r, i) in t.rules.items" :key="i">
              <i :class="r.tone"></i>
              <div>
                <p class="rt">{{ r.title }}</p>
                <p class="rn">{{ r.note }}</p>
              </div>
            </li>
          </ul>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ t.alerts.title }}</h2>
            <span class="sub">{{ t.alerts.sub }}</span>
          </div>

          <p v-if="!data.alerts.length" class="empty">{{ t.alerts.empty }}</p>
          <ul class="log">
            <li v-for="(a, i) in data.alerts" :key="i">
              <span class="at num">{{ fmtWhen(a.at) }}</span>
              <span class="tx">{{ a.text }}</span>
            </li>
          </ul>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ t.retention.title }}</h2>
            <span class="sub">{{ t.retention.sub }}</span>
          </div>

          <p class="keep">{{ t.retention.rounds(data.retention.rounds) }}</p>
          <p class="keep">{{ t.retention.perDay }}</p>
          <p class="keep">{{ t.retention.cap(data.retention.days) }}</p>
          <p class="keep num">{{ t.retention.size(data.retention.size) }}</p>
        </BaseCard>
      </div>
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
.acts {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}
.who {
  font-size: 11.5px;
  color: var(--v-faint);
}
.tip {
  margin: -6px 0 12px;
  font-size: 11.5px;
  color: var(--v-brand);
}

.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 16px;
  align-items: start;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 14px;
}
.head.padded {
  padding: 21px 21px 0;
  margin-bottom: 0;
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
  gap: 12px;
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
  width: 9px;
  height: 9px;
  border-radius: 2px;
}
.legend i.ok {
  background: var(--v-ok-bg);
}
.legend i.slow {
  background: var(--v-amber-bg);
}
.legend i.fail {
  background: var(--v-red-bg);
}
.legend i.none {
  background: var(--v-line-soft);
}

.matrix {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-x: auto;
}
.mrow {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr) 66px 54px;
  align-items: center;
  gap: 10px;
}
.mname {
  overflow: hidden;
  font-size: 11.5px;
  color: var(--v-text-soft);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cells {
  display: flex;
  gap: 2px;
  min-width: 320px;
}
.cells i {
  flex: 1;
  height: 15px;
  border-radius: 2px;
}
.cells i.ok {
  background: var(--v-ok-bg);
}
.cells i.slow {
  background: var(--v-amber-bg);
}
.cells i.fail {
  background: var(--v-red-bg);
}
.cells i.none {
  background: var(--v-line-soft);
}
.mnum,
.mup {
  font-size: 11px;
  color: var(--v-muted);
  text-align: right;
}
.axisrow {
  margin-top: 2px;
}
.axis {
  display: flex;
  justify-content: space-between;
  min-width: 320px;
  font-size: 10px;
  color: var(--v-faint-2);
}

.scale {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--v-faint-2);
}
.srow {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr) 74px;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.srow:last-child {
  margin-bottom: 0;
}
.sname {
  overflow: hidden;
  font-size: 11.5px;
  color: var(--v-text-soft);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bar {
  position: relative;
  height: 8px;
  overflow: hidden;
  background: var(--v-track);
  border-radius: 4px;
}
.bar i {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: 4px;
}
.bar .p95 {
  background: var(--v-brand-soft-2);
}
.bar .p50 {
  background: var(--v-brand);
}
.sval {
  font-size: 11px;
  color: var(--v-muted);
  text-align: right;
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

.rules li {
  display: flex;
  gap: 9px;
  padding: 11px 0;
  border-top: 1px solid var(--v-line-soft);
}
.rules li:first-child {
  padding-top: 0;
  border-top: 0;
}
.rules i {
  flex: none;
  width: 5px;
  height: 5px;
  margin-top: 6px;
  border-radius: 50%;
}
.rules i.warn {
  background: var(--v-amber);
}
.rules i.bad {
  background: var(--v-red);
}
.rt {
  font-size: 12px;
  color: var(--v-text);
}
.rn {
  margin-top: 2px;
  font-size: 11px;
  color: var(--v-faint);
}

.log li {
  display: flex;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px solid var(--v-line-soft);
  font-size: 11.5px;
}
.log li:first-child {
  padding-top: 0;
  border-top: 0;
}
.at {
  flex: none;
  color: var(--v-faint);
}
.tx {
  color: var(--v-text-soft);
}
.empty {
  font-size: 11.5px;
  color: var(--v-faint);
}

.keep {
  font-size: 11.5px;
  color: var(--v-text-soft);
  line-height: 1.9;
}

@media (max-width: 1180px) {
  .grid {
    grid-template-columns: minmax(0, 1fr) 300px;
  }
}

@media (max-width: 959px) {
  .kpis {
    grid-template-columns: repeat(2, 1fr);
  }
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .mrow {
    grid-template-columns: 108px minmax(0, 1fr) 64px 50px;
    gap: 8px;
  }
  .srow {
    grid-template-columns: 108px minmax(0, 1fr) 68px;
    gap: 8px;
  }
  /* 图例换到第二行，别在窄屏上把它藏了 */
  .legend {
    width: 100%;
    margin-left: 0;
  }
}

@media (max-width: 640px) {
  .lead {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 520px) {
  .kpis {
    grid-template-columns: 1fr;
  }
}
</style>
