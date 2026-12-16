<template>
  <button
    class="icon-button"
    :class="{ flush }"
    type="button"
    :aria-label="label"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
defineProps<{ label: string; flush?: boolean }>();
defineEmits<{ click: [] }>();
</script>

<style scoped>
.icon-button {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 32px;
  padding: 0;
  color: var(--v-body);
  font-size: 16px;
  background: transparent;
  border: 1px solid var(--v-line);
  border-radius: var(--v-radius-sm);
  cursor: pointer;
  transition:
    color 0.15s ease,
    background-color 0.15s ease,
    border-color 0.15s ease;
}
.icon-button:hover {
  color: var(--v-ink);
  background: var(--v-bg);
}
.icon-button:focus-visible {
  outline: 2px solid var(--v-brand);
  outline-offset: 1px;
}

/* 塞进描边容器里时不再自带边框，免得两层线 */
.flush {
  width: 32px;
  border-color: transparent;
}
</style>
