<script setup lang="ts">
import { computed } from "vue";
import { text } from "../config/text";
import type { PublicSite } from "@shared/api";

const props = defineProps<{ sites: PublicSite[] | null; at: string | null }>();

// 有一条没通就别说全部正常
const allOk = computed(() => (props.sites ?? []).every((p) => p.online));

// 拉 KV 里最后一轮的时间，换算成几分钟前
const minutesAgo = computed(() => {
  if (!props.at) return null;
  const gap = Date.now() - Date.parse(props.at);
  return Number.isFinite(gap) ? Math.max(0, Math.round(gap / 60000)) : null;
});

const foot = computed(() => {
  const n = minutesAgo.value;
  if (n === null) return text.portal.status.foot;
  return `${text.portal.status.foot} · ${n === 0 ? text.portal.status.justNow : text.portal.status.minutesAgo(n)}`;
});
</script>

<template>
  <div class="status">
    <div class="head">
      {{ text.portal.status.title }}
      <b v-if="sites" :class="{ partial: !allOk }">
        {{ allOk ? text.portal.status.allOk : text.portal.status.partial }}
      </b>
      <b v-else class="idle">{{ text.portal.status.pending }}</b>
    </div>

    <p v-if="!sites" class="wait">{{ text.portal.status.waiting }}</p>

    <div v-for="p in sites ?? []" :key="p.host" class="row">
      <span class="dot" :class="{ bad: !p.online }"></span>
      <span class="host mono">{{ p.host }}</span>
      <span class="ms num">{{ p.ms === null ? text.portal.status.noMs : text.portal.status.ms(p.ms) }}</span>
    </div>

    <div class="foot">{{ foot }}</div>
  </div>
</template>

<style scoped>
.status {
  flex: 1;
  min-width: 0;
  margin-top: 6px;
  padding: 18px 22px 12px;
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-lg);
  box-shadow: var(--v-shadow);
}

.head {
  display: flex;
  align-items: center;
  padding-bottom: 4px;
  font-size: 12px;
  color: var(--v-muted);
}
.head b {
  margin-left: auto;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--v-ok);
}
.head b.partial {
  color: var(--v-red);
}
.head b.idle {
  color: var(--v-faint);
}

.wait {
  padding: 42px 0;
  font-size: 11.5px;
  color: var(--v-faint);
  text-align: center;
}

.row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9.5px 0;
  border-bottom: 1px solid var(--v-line-soft);
}
.row:last-of-type {
  border-bottom: none;
}

.dot {
  width: 6px;
  height: 6px;
  flex: 0 0 6px;
  border-radius: 50%;
  background: var(--v-ok);
  box-shadow: 0 0 0 3px rgba(47, 158, 110, 0.12);
}
.dot.bad {
  background: var(--v-red);
  box-shadow: 0 0 0 3px rgba(201, 72, 63, 0.12);
}

.host {
  font-size: 12.5px;
  color: var(--v-ink-soft-2);
}
.ms {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--v-faint);
}

.foot {
  padding: 9px 0 4px;
  font-size: 11px;
  color: var(--v-faint);
  border-top: 1px solid var(--v-line-soft);
}

@media (max-width: 640px) {
  .status {
    padding: 14px 16px 10px;
  }
  .row {
    padding: 8.5px 0;
  }
  .host {
    font-size: 12px;
  }
  .wait {
    padding: 30px 0;
  }
}
</style>
