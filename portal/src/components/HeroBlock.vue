<script setup lang="ts">
import { sites, site } from "../config";
import { text } from "../config/text";
import StatusPanel from "./StatusPanel.vue";
import type { PublicSite } from "@shared/api";

defineProps<{ status: PublicSite[] | null; at: string | null }>();

const t = text.portal.hero;
const blogHost = sites.find((s) => s.id === "blog")?.host ?? "";
</script>

<template>
  <div class="hero">
    <div class="left">
      <div class="eyebrow">{{ t.eyebrow }}</div>
      <h1>
        {{ t.title }}<br />{{ t.accent }}<em>{{ t.tail }}</em>
      </h1>
      <p class="lead">{{ t.lead }}</p>

      <div class="actions">
        <a class="btn primary" :href="`https://${blogHost}`" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24">
            <path d="M4 5h7a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4Z" />
            <path d="M20 5h-7a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h7Z" />
          </svg>
          {{ t.primary }}
        </a>
        <a class="btn ghost" :href="site.repo" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24">
            <path
              d="M9 19c-4 1.2-4-2.1-6-2.6m12 5.2v-3.6a3.3 3.3 0 0 0-.9-2.5c3-.3 5.9-1.5 5.9-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.2-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 1.7 5.3 2 5.3 2a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.8 9c0 5 2.9 6.2 5.9 6.5a3.3 3.3 0 0 0-.9 2.5V21"
            />
          </svg>
          {{ t.ghost }}
        </a>
      </div>
    </div>

    <StatusPanel :sites="status" :at="at" />
  </div>
</template>

<style scoped>
.hero {
  display: flex;
  align-items: flex-start;
  gap: 96px;
  padding: 62px 68px 44px;
  background: linear-gradient(175deg, var(--v-brand-wash) 0%, var(--v-bg-soft) 72%);
}

.left {
  width: 720px;
  flex: 0 0 720px;
  min-width: 0;
}

.eyebrow {
  font-size: 11.5px;
  color: var(--v-brand);
  letter-spacing: 3px;
}

h1 {
  margin-top: 17px;
  font-size: 43px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
}
h1 em {
  font-style: normal;
  color: var(--v-brand);
}

.lead {
  max-width: 630px;
  margin-top: 19px;
  font-size: 14.5px;
  line-height: 1.98;
  color: var(--v-body);
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 29px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 11px 20px;
  font-size: 13.5px;
  border-radius: 8px;
}
.btn svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}
.btn.primary {
  background: var(--v-brand);
  color: #fff;
}
.btn.ghost {
  background: var(--v-surface);
  border: 1px solid var(--v-line);
  color: var(--v-text);
}

@media (max-width: 1180px) {
  .hero {
    flex-direction: column;
    gap: 28px;
    padding: 44px 32px 34px;
  }
  .left {
    width: 100%;
    flex: 1 1 auto;
  }
  h1 {
    font-size: 34px;
  }
}

@media (max-width: 900px) {
  .hero {
    padding: 34px 24px 28px;
  }
  h1 {
    margin-top: 13px;
    font-size: 30px;
  }
  .lead {
    margin-top: 15px;
    font-size: 14px;
  }
  .actions {
    margin-top: 22px;
  }
}

@media (max-width: 640px) {
  .hero {
    gap: 22px;
    padding: 26px 16px 24px;
  }
  .eyebrow {
    font-size: 10.5px;
    letter-spacing: 2.2px;
  }
  h1 {
    font-size: 25px;
    line-height: 1.36;
    letter-spacing: -0.4px;
  }
  .lead {
    font-size: 13.5px;
    line-height: 1.85;
  }
  .actions {
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 20px;
  }
  .btn {
    padding: 10px 16px;
    font-size: 13px;
  }
}

@media (max-width: 420px) {
  h1 {
    font-size: 22px;
  }
  .btn {
    padding: 9px 14px;
  }
}
</style>
