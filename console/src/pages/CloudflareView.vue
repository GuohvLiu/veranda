<script setup lang="ts">
import BaseCard from "@shared/components/BaseCard.vue";
import { text } from "../config/text";
</script>

<template>
  <BaseCard :span="2">
    <p class="hint">{{ text.console.stub }}</p>
  </BaseCard>
</template>

<style scoped>
.hint {
  font-size: 12.5px;
  color: var(--v-faint);
}
</style>
