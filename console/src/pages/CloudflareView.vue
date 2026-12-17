<script setup lang="ts">
import { computed } from "vue";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import KpiCard from "@shared/components/KpiCard.vue";
import SkeletonView from "../components/SkeletonView.vue";
import { useApi } from "../composables/useApi";
import { text } from "../config/text";
import { fmtDay, fmtNum, fmtWhen } from "../utils/format";
import type { Cloudflare, SettingItem } from "@shared/api";

const { data, loading, error } = useApi<Cloudflare>("/api/cloudflare");

const t = text.cloudflare;

const usage = computed(() => data.value?.usage ?? null);

// 柱子按最高那根铺满，量小的时候才看得出起伏
const bars = computed(() => {
  const rows = usage.value?.workers ?? [];
  const max = Math.max(...rows.map((r) => r.requests), 1);
  return rows.map((r) => ({
    date: r.date,
    label: fmtDay(r.date),
    h: Math.max(5, (r.requests / max) * 100)
  }));
});

const week = computed(() => (usage.value?.workers ?? []).reduce((n, r) => n + r.requests, 0));

const settingLabel = (key: SettingItem["key"]) =>
  ({
    ssl: t.settings.ssl,
    minTls: t.settings.minTls,
    alwaysHttps: t.settings.alwaysHttps,
    hsts: t.settings.hsts,
    tls13: t.settings.tls13,
    http3: t.settings.http3,
    brotli: t.settings.brotli
  })[key];

// 开关类说"已开启/未开启"，HSTS 顺带把 max-age 折成天数
function settingValue(s: SettingItem): string {
  if (s.key === "ssl") return t.settings.sslMode(s.value);
  if (s.flag === null) return s.value;
  if (!s.flag) return t.settings.off;
  return s.key === "hsts" && s.num ? `${t.settings.on} · ${t.settings.days(s.num)}` : t.settings.on;
}

const settings = computed(() =>
  (data.value?.settings ?? []).map((s) => ({
    key: s.key,
    label: settingLabel(s.key),
    value: settingValue(s),
    on: s.flag !== false
  }))
);

const dnsColumns = [
  { key: "name", label: t.dns.name, align: "left" as const },
  { key: "content", label: t.dns.content, align: "left" as const },
  { key: "proxy", label: t.dns.proxy, align: "left" as const }
];

const dnsRows = computed(() =>
  (data.value?.dns ?? []).map((r) => ({
    name: r.name,
    content: `${r.content} · ${r.type}`,
    proxied: r.proxied
  }))
);

const certs = computed(() =>
  (data.value?.certs ?? []).map((c) => ({
    id: c.id,
    host: c.host,
    kind: c.kind === "universal" ? t.certs.universal : t.certs.advanced,
    expires: t.certs.expires(fmtDay(c.expires))
  }))
);

// D1 报得出来大小，R2 只有建立时间，KV 只有名字，就按各自的真话说
function storageNote(s: { size: number | null; since: string | null }): string {
  if (s.size !== null) return t.storage.size(String(Math.round(s.size / 1024)));
  if (s.since) return t.storage.since(fmtDay(s.since));
  return "";
}

const storageLabel = (key: "d1" | "r2" | "kv") => t.storage[key];
</script>

<template>
  <SkeletonView v-if="loading" :kpis="4" :rows="3" />
  <p v-else-if="error" class="state">{{ text.common.failed }}</p>

  <template v-else-if="data">
    <div class="lead">
      <span>{{ t.zone(data.facts.zone, data.facts.plan) }}</span>
      <span class="range">{{ fmtWhen(data.at) }}</span>
      <a class="dash" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
        {{ t.dash }}
      </a>
    </div>

    <div v-if="usage" class="cards">
      <KpiCard :label="t.usage.workers" :value="fmtNum(usage.today)" :note="t.usage.today" />
      <KpiCard :label="t.usage.d1Read" :value="fmtNum(usage.d1Read)" :note="t.usage.window(7)" />
      <KpiCard :label="t.usage.kvOps" :value="fmtNum(usage.kvOps)" :note="t.usage.window(7)" />
      <KpiCard :label="t.usage.r2Ops" :value="fmtNum(usage.r2Ops)" :note="t.usage.window(7)" />
    </div>

    <div class="cols">
      <div class="lcol">
        <BaseCard v-if="bars.length">
          <div class="head">
            <h2>{{ t.trend.title }}</h2>
            <span class="sub">{{ t.trend.sub }}</span>
            <span class="total">{{ t.trend.total(fmtNum(week)) }}</span>
          </div>

          <div class="bars">
            <div v-for="(b, i) in bars" :key="b.date" class="col">
              <i
                :style="{ height: `${b.h}%` }"
                :class="{ last: i === bars.length - 1 }"
                :title="`${b.label} · ${fmtNum(usage?.workers[i]?.requests ?? 0)}`"
              ></i>
              <span>{{ b.label }}</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard v-if="dnsRows.length" flush>
          <div class="head">
            <h2>{{ t.dns.title }}</h2>
            <span class="sub">{{ t.dns.sub }}</span>
            <a class="link" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
              {{ t.dns.link }}
            </a>
          </div>

          <DataTable :columns="dnsColumns" :rows="dnsRows">
            <template #proxy="{ row }">
              <span class="prox" :class="{ on: row.proxied }">
                {{ row.proxied ? t.dns.proxied : t.dns.dnsOnly }}
              </span>
            </template>
          </DataTable>
        </BaseCard>
      </div>

      <div class="rcol">
        <BaseCard v-if="settings.length">
          <div class="head">
            <h2>{{ t.settings.title }}</h2>
            <a class="link" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
              {{ t.settings.link }}
            </a>
          </div>

          <ul class="rows">
            <li v-for="s in settings" :key="s.key">
              <span class="k">{{ s.label }}</span>
              <span class="v" :class="{ dim: !s.on }">{{ s.value }}</span>
            </li>
          </ul>
        </BaseCard>

        <BaseCard v-if="certs.length">
          <div class="head">
            <h2>{{ t.certs.title }}</h2>
            <span class="sub">{{ t.certs.sub }}</span>
          </div>

          <ul class="rows">
            <li v-for="c in certs" :key="c.id">
              <span class="k">{{ c.kind }}</span>
              <span class="v mono">{{ c.host }}</span>
              <span class="at">{{ c.expires }}</span>
            </li>
          </ul>
        </BaseCard>

        <BaseCard v-if="data.scripts.length">
          <div class="head">
            <h2>{{ t.scripts.title }}</h2>
            <span class="sub">{{ t.scripts.sub }}</span>
          </div>

          <ul class="rows">
            <li v-for="s in data.scripts" :key="s.id">
              <span class="v mono">{{ s.id }}</span>
              <span class="at">{{ fmtWhen(s.updated) }}</span>
            </li>
          </ul>
        </BaseCard>

        <BaseCard v-if="data.storage.length">
          <div class="head">
            <h2>{{ t.storage.title }}</h2>
          </div>

          <ul class="rows">
            <li v-for="s in data.storage" :key="`${s.key}-${s.name}`">
              <span class="k">{{ storageLabel(s.key) }}</span>
              <span class="v mono">{{ s.name }}</span>
              <span class="at">{{ storageNote(s) }}</span>
            </li>
          </ul>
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
  font-size: 12px;
  color: var(--v-muted);
}
.range {
  padding: 3px 10px;
  font-size: 11px;
  color: var(--v-brand);
  background: var(--v-brand-bg);
  border-radius: 5px;
}
.dash {
  margin-left: auto;
  padding: 5px 12px;
  font-size: 12px;
  color: var(--v-text-btn);
  border: 1px solid var(--v-line);
  border-radius: 6px;
  background: var(--v-surface);
}
.dash:hover {
  color: var(--v-brand);
  border-color: var(--v-brand);
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 16px;
  align-items: start;
}
.lcol,
.rcol {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 20px 21px 6px;
}
h2 {
  font-size: 13.5px;
  font-weight: 600;
}
.sub {
  font-size: 11.5px;
  color: var(--v-faint);
}
.link {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-brand);
}
.total {
  margin-left: auto;
  font-size: 11px;
  color: var(--v-faint);
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 148px;
  padding: 10px 21px 18px;
}
.bars .col {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  height: 100%;
}
.bars i {
  width: 100%;
  max-width: 46px;
  background: var(--v-brand-soft-2);
  border-radius: 3px 3px 0 0;
}
.bars i.last {
  background: var(--v-brand);
}
.bars span {
  font-size: 10.5px;
  color: var(--v-faint);
}

.rows {
  list-style: none;
  padding: 2px 21px 14px;
}
.rows li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 11.5px;
  border-top: 1px solid var(--v-line-soft);
}
.rows li:first-child {
  border-top: 0;
}
.k {
  flex: none;
  width: 72px;
  color: var(--v-muted);
}
.v {
  flex: 1;
  min-width: 0;
  color: var(--v-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v.dim {
  color: var(--v-faint);
}
.at {
  flex: none;
  font-size: 10.5px;
  color: var(--v-faint);
}

.prox {
  display: inline-block;
  padding: 2px 8px;
  font-size: 10.5px;
  color: var(--v-muted);
  background: var(--v-line-soft);
  border-radius: 4px;
}
.prox.on {
  color: var(--v-amber);
  background: var(--v-amber-bg);
}

@media (max-width: 959px) {
  .cols {
    grid-template-columns: minmax(0, 1fr);
  }
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .cards {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
