<template>
  <span class="mark">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.6" y="4.4" width="16.8" height="2.2" rx="0.9" />
      <rect x="4.6" y="7.6" width="2.6" height="8.8" rx="0.8" />
      <rect x="10.7" y="7.6" width="2.6" height="8.8" rx="0.8" />
      <rect x="16.8" y="7.6" width="2.6" height="8.8" rx="0.8" />
      <rect x="3.6" y="17.4" width="16.8" height="2.2" rx="0.9" />
    </svg>
  </span>
</template>

<style scoped>
/* 三根柱子加上下横梁的门廊，尺寸和颜色都交给外面那层 */
.mark {
  display: block;
  width: 100%;
  height: 100%;
}
.mark svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
}
</style>
