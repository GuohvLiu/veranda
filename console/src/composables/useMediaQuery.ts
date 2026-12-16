import { onBeforeUnmount, ref } from "vue";

// 断点判断跟着窗口走，组件卸载时把监听摘掉
export function useMediaQuery(query: string) {
  const mql = window.matchMedia(query);
  const matches = ref(mql.matches);

  const sync = (e: MediaQueryListEvent) => {
    matches.value = e.matches;
  };

  mql.addEventListener("change", sync);
  onBeforeUnmount(() => mql.removeEventListener("change", sync));

  return matches;
}
