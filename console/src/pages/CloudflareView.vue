<script setup lang="ts">
import { computed } from "vue";
import BaseCard from "@shared/components/BaseCard.vue";
import DataTable from "@shared/components/DataTable.vue";
import MeterBar from "@shared/components/MeterBar.vue";
import StatusPill from "@shared/components/StatusPill.vue";
import QuotaCard from "../components/QuotaCard.vue";
import SkeletonView from "../components/SkeletonView.vue";
import { useApi } from "../composables/useApi";
import { text } from "../config/text";
import { fmtWhen } from "../utils/format";
import type { Cloudflare } from "@shared/api";

const { data, loading, error } = useApi<Cloudflare>("/api/cloudflare");

const matrixColumns = [
  { key: "label", label: text.cloudflare.matrix.resource, align: "left" as const },
  { key: "usedText", label: text.cloudflare.matrix.used },
  { key: "limitText", label: text.cloudflare.matrix.limit },
  { key: "share", label: text.cloudflare.matrix.share, align: "left" as const },
  { key: "source", label: text.cloudflare.matrix.source, align: "left" as const }
];

const matrixRows = computed(() =>
  (data.value?.matrix ?? []).map((m) => ({
    label: m.label,
    usedText: m.usedText ?? "—",
    limitText: m.limitText ?? "—",
    ratio: m.ratio,
    source: m.source || "—"
  }))
);

const dnsColumns = [
  { key: "name", label: text.cloudflare.dns.name, align: "left" as const },
  { key: "content", label: text.cloudflare.dns.content, align: "left" as const },
  { key: "proxy", label: text.cloudflare.dns.proxy, align: "left" as const },
  { key: "ttl", label: text.cloudflare.dns.ttl }
];

const dnsRows = computed(() =>
  (data.value?.dns ?? []).map((r) => ({
    name: r.name,
    content: `${r.content} · ${r.type}`,
    proxied: r.proxied,
    ttl: text.cloudflare.dns.auto
  }))
);

const shareText = (r: number | null) => {
  if (r === null) return "—";
  if (r >= 1) return text.cloudflare.matrix.over;
  return `${Math.round(r * 100)}%`;
};

const barTone = (r: number | null) => (r === null ? "brand" : r >= 1 ? "red" : r >= 0.8 ? "amber" : "brand");

// 命中率都在 0.88 上下，按自身区间铺开才看得出起伏
const cacheBars = computed(() => {
  const s = data.value?.cache.series ?? [];
  if (!s.length) return [];
  const min = Math.min(...s);
  const max = Math.max(...s);
  const span = max - min || 0.01;
  return s.map((v) => 38 + ((v - min) / span) * 62);
});

const certTone = (t?: string) => (t as "ok" | "warn" | "bad" | "idle") ?? "idle";
</script>

<template>
  <SkeletonView v-if="loading" :kpis="6" :rows="3" />
  <p v-else-if="error" class="state">{{ text.common.failed }}</p>

  <template v-else-if="data">
    <div class="lead">
      <span>{{ text.cloudflare.zone(data.zone, data.plan, data.account) }}</span>
      <span class="range">{{ data.range }}</span>
      <a class="dash" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
        {{ text.cloudflare.dash }}
      </a>
    </div>

    <div class="cards">
      <QuotaCard
        v-for="c in data.cards"
        :key="c.key"
        :label="c.label"
        :used-text="c.usedText"
        :limit-text="c.limitText"
        :ratio="c.ratio"
        :note="c.note"
      />
    </div>

    <div class="cols">
      <div class="lcol">
        <BaseCard flush>
          <div class="head">
            <h2>{{ text.cloudflare.matrix.title }}</h2>
            <span class="sub">{{ text.cloudflare.matrix.sub }}</span>
          </div>

          <DataTable :columns="matrixColumns" :rows="matrixRows">
            <template #share="{ row }">
              <div class="share">
                <MeterBar
                  :value="Math.min(100, (Number(row.ratio) || 0) * 100)"
                  :tone="barTone(row.ratio as number | null)"
                />
                <span class="num">{{ shareText(row.ratio as number | null) }}</span>
              </div>
            </template>
          </DataTable>
        </BaseCard>

        <BaseCard flush>
          <div class="head">
            <h2>{{ text.cloudflare.dns.title }}</h2>
            <span class="sub">{{ text.cloudflare.dns.sub }}</span>
            <a class="link" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
              {{ text.cloudflare.dns.link }}
            </a>
          </div>

          <DataTable :columns="dnsColumns" :rows="dnsRows">
            <template #proxy="{ row }">
              <span class="prox" :class="{ on: row.proxied }">
                {{ row.proxied ? text.cloudflare.dns.proxied : text.cloudflare.dns.dnsOnly }}
              </span>
            </template>
          </DataTable>
        </BaseCard>
      </div>

      <div class="rcol">
        <BaseCard>
          <div class="head">
            <h2>{{ text.cloudflare.certs.title }}</h2>
            <a class="link" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
              {{ text.cloudflare.certs.link }}
            </a>
          </div>

          <ul class="certs">
            <li v-for="c in data.certs" :key="c.key">
              <span class="k">{{ c.label }}</span>
              <span class="v">{{ c.value }}</span>
              <StatusPill v-if="c.badge" class="pill" :label="c.badge.text" :tone="certTone(c.badge.tone)" />
            </li>
          </ul>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ text.cloudflare.cache.title }}</h2>
            <span class="sub">{{ text.cloudflare.cache.sub }}</span>
          </div>

          <div class="bars">
            <i
              v-for="(h, i) in cacheBars"
              :key="i"
              :style="{ height: `${h}%` }"
              :class="{ last: i === cacheBars.length - 1 }"
            ></i>
          </div>

          <div class="hit">
            <span>{{ text.cloudflare.cache.overall }}</span>
            <b class="num">{{ (data.cache.overall * 100).toFixed(1) }}%</b>
            <em>{{
              text.cloudflare.cache.diff(`${data.cache.diff >= 0 ? "+" : ""}${(data.cache.diff * 100).toFixed(1)}`)
            }}</em>
          </div>

          <ul class="rules">
            <li v-for="r in data.cache.rules" :key="r.path">
              <span class="p mono">{{ r.path }}</span>
              <span class="pol">{{ r.policy }} · {{ r.hit }}</span>
            </li>
          </ul>
        </BaseCard>

        <BaseCard>
          <div class="head">
            <h2>{{ text.cloudflare.channels.title }}</h2>
            <span class="sub">{{ text.cloudflare.channels.sub }}</span>
          </div>

          <ul class="chans">
            <li v-for="c in data.channels" :key="c.name">
              <span class="n">{{ c.name }}</span>
              <span class="k">{{ c.kind }}</span>
              <span class="at">{{ fmtWhen(c.at) }}</span>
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
  grid-template-columns: repeat(4, 1fr);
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

.share {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-right: 18px;
}
.share :deep(.bar) {
  flex: 1;
  min-width: 90px;
}
.share span {
  flex: none;
  width: 34px;
  font-size: 11.5px;
  color: var(--v-muted);
  text-align: right;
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

.certs {
  list-style: none;
}
.certs li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 11.5px;
  border-top: 1px solid var(--v-line-soft);
}
.certs li:first-child {
  border-top: 0;
}
.k {
  flex: none;
  width: 82px;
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
.pill {
  flex: none;
  transform: scale(0.92);
  transform-origin: right center;
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 76px;
  margin: 4px 0 12px;
}
.bars i {
  flex: 1;
  background: var(--v-brand-soft-2);
  border-radius: 2px 2px 0 0;
}
.bars i.last {
  background: var(--v-brand);
}

.hit {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-bottom: 10px;
  font-size: 11.5px;
  color: var(--v-muted);
  border-bottom: 1px solid var(--v-line-soft);
}
.hit b {
  font-size: 19px;
  font-weight: 600;
  color: var(--v-ink);
}
.hit em {
  margin-left: auto;
  font-style: normal;
  font-size: 10.5px;
  color: var(--v-ok);
}

.rules,
.chans {
  list-style: none;
}
.rules li {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 0;
  border-top: 1px solid var(--v-line-soft);
}
.rules li:first-child {
  border-top: 0;
}
.p {
  font-size: 11.5px;
  color: var(--v-text);
}
.pol {
  font-size: 10.5px;
  color: var(--v-faint);
}

.chans li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 11.5px;
  border-top: 1px solid var(--v-line-soft);
}
.chans li:first-child {
  border-top: 0;
}
.chans .n {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--v-text);
}
.chans .k {
  width: auto;
  font-size: 10.5px;
  color: var(--v-muted);
}
.chans .at {
  flex: none;
  font-size: 10.5px;
  color: var(--v-faint);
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
