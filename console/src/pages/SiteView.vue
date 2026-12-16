<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import BaseCard from "@shared/components/BaseCard.vue";
import { sites } from "../config";
import { text } from "../config/text";

const route = useRoute();
const current = computed(() => sites.find((s) => s.id === String(route.params.id)));
</script>

<template>
  <BaseCard :span="2">
    <h2 v-if="current">{{ current.name }}</h2>
    <p class="hint">{{ current ? text.console.stub : text.console.unknownSite }}</p>
  </BaseCard>
</template>

<style scoped>
h2 {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
}
.hint {
  font-size: 12.5px;
  color: var(--v-faint);
}
</style>
