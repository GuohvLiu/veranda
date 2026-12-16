<script setup lang="ts">
import { computed } from "vue";
import { text } from "../config/text";
import type { Probe } from "../content";

const props = defineProps<{ probes: Probe[]; minutesAgo: number }>();

// 有一条没通就别说全部正常
const allOk = computed(() => props.probes.every((p) => p.ok));
const foot = computed(() => text.portal.status.minutesAgo(props.minutesAgo));
</script>

<template>
  <div class="status">
    <div class="head">
      {{ text.portal.status.title }}
      <b>{{ allOk ? text.portal.status.allOk : text.portal.status.partial }}</b>
    </div>

    <div v-for="p in probes" :key="p.host" class="row">
      <span class="dot" :class="{ bad: !p.ok }"></span>
      <span class="host mono">{{ p.host }}</span>
      <span class="ms num">{{ text.portal.status.ms(p.ms) }}</span>
    </div>

    <div class="foot">{{ text.portal.status.foot }} · {{ foot }}</div>
  </div>
</template>

<style scoped>
.status {
  flex: 1;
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
</style>
