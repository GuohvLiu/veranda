<script setup lang="ts">
withDefaults(defineProps<{ label: string; tone?: "ok" | "warn" | "bad" | "idle" }>(), { tone: "idle" });
</script>

<template>
  <span class="pill" :class="tone"><i></i>{{ label }}</span>
</template>

<style scoped>
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: var(--v-radius-sm);
  font-size: 11.5px;
}
.pill i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}
.ok {
  color: var(--v-ok);
  background: var(--v-ok-bg);
}
.warn {
  color: var(--v-amber);
  background: var(--v-amber-bg);
}
.bad {
  color: var(--v-red);
  background: var(--v-red-bg);
}
.idle {
  color: var(--v-muted);
  background: var(--v-line-soft);
}
</style>
