import { ref } from "vue";

const TIMEOUT = 8000;

// 三个状态都摆出来，页面只认 loading 和 error，不用自己写 try/catch。
// 拿不到就当失败，别让页面停在半截数据上
export function useApi<T>(path: string) {
  const data = ref<T | null>(null);
  const loading = ref(false);
  const error = ref(false);

  async function load() {
    loading.value = true;
    error.value = false;
    try {
      const res = await fetch(path, { signal: AbortSignal.timeout(TIMEOUT) });
      if (!res.ok) throw new Error(String(res.status));
      data.value = (await res.json()) as T;
    } catch {
      data.value = null;
      error.value = true;
    } finally {
      loading.value = false;
    }
  }

  load();

  return { data, loading, error, reload: load };
}
