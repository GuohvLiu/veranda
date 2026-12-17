<script setup lang="ts">
import { friends } from "../config";
import { text } from "../config/text";
import FriendIcon from "./FriendIcon.vue";

const t = text.portal.footer;
const year = new Date().getFullYear();
</script>

<template>
  <footer>
    <p class="base">
      <span>{{ t.copyright(year) }}</span>
      <span class="sep">·</span>
      {{ t.github }}
      <span class="sep">·</span>
      {{ t.cloudflare }}
    </p>

    <nav class="friends" :aria-label="t.links">
      <a
        v-for="s in friends"
        :key="s.id"
        :href="`https://${s.host}`"
        target="_blank"
        rel="noreferrer"
        :aria-label="s.tip"
        :data-tip="s.tip"
      >
        <FriendIcon :name="s.id" />
      </a>
    </nav>
  </footer>
</template>

<style scoped>
footer {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 36px;
  padding: 10px 68px;
  font-size: 11.5px;
  color: var(--v-faint);
  border-top: 1px solid var(--v-line);
}

.base {
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}
.base a:hover {
  color: var(--v-brand);
}
/* 三个点当分隔，压淡一点免得抢字 */
.sep {
  opacity: 0.6;
}

.friends {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}
.friends a {
  position: relative;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: var(--v-muted);
  border-radius: var(--v-radius-sm);
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}
.friends a:hover {
  color: var(--v-brand);
  background: var(--v-bg);
}
.friends a:focus-visible {
  outline: 2px solid var(--v-brand);
  outline-offset: 1px;
}

/* 名字平时收起来，指上去才浮出来 */
.friends a::after {
  content: attr(data-tip);
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  padding: 3px 7px;
  color: var(--v-surface);
  background: var(--v-ink);
  border-radius: 4px;
  font-size: 11px;
  line-height: 1.4;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 2px);
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.friends a:hover::after,
.friends a:focus-visible::after {
  opacity: 1;
  transform: translate(-50%, 0);
}

/* 最右一个贴着页边，气泡改左对齐免得顶出去 */
.friends a:last-of-type::after {
  left: auto;
  right: 0;
  transform: translate(0, 2px);
}
.friends a:last-of-type:hover::after,
.friends a:last-of-type:focus-visible::after {
  transform: translate(0, 0);
}

@media (max-width: 1180px) {
  footer {
    padding: 10px 32px;
  }
}

@media (max-width: 900px) {
  footer {
    padding: 10px 24px;
  }
}

@media (max-width: 640px) {
  footer {
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 28px;
    padding: 12px 16px;
  }
  .base {
    font-size: 11px;
  }
  .friends {
    margin-left: auto;
  }
}

@media (max-width: 420px) {
  footer {
    font-size: 10.5px;
  }
  .friends a {
    width: 26px;
    height: 26px;
  }
}
</style>
