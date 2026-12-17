<script lang="ts">
export interface Column {
  key: string;
  label: string;
  align?: "left" | "right";
  mono?: boolean;
}
</script>

<script setup lang="ts" generic="T extends Record<string, unknown>">
withDefaults(defineProps<{ columns: Column[]; rows: T[] }>(), {});
</script>

<template>
  <div class="roll">
    <table class="tbl">
      <thead>
        <tr>
          <th v-for="c in columns" :key="c.key" :style="{ textAlign: c.align ?? 'right' }">
            {{ c.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="i">
          <td
            v-for="c in columns"
            :key="c.key"
            :class="{ mono: c.mono }"
            :style="{ textAlign: c.align ?? 'right' }"
          >
            <!-- 名字、状态这类要带图标或点的格子，用同名插槽自己画 -->
            <slot :name="c.key" :row="row">{{ (row as Record<string, unknown>)[c.key] }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.roll {
  overflow-x: auto;
}

.tbl {
  width: 100%;
  border-collapse: collapse;
}
th {
  padding: 12px 0 8px;
  font-size: 10.5px;
  font-weight: 400;
  color: var(--v-faint);
  letter-spacing: 0.3px;
}
th:first-child {
  padding-left: 18px;
}
th:last-child {
  padding-right: 18px;
}
td {
  padding: 11px 0;
  font-size: 12.5px;
  color: var(--v-text);
  border-top: 1px solid var(--v-line-soft);
}
td:first-child {
  padding-left: 18px;
}
td:last-child {
  padding-right: 18px;
}

/* 窄屏让这张表自己横向滚，别把每格的字挤成竖排 */
@media (max-width: 959px) {
  .tbl {
    min-width: 520px;
  }
  th,
  td {
    white-space: nowrap;
  }
}
</style>
