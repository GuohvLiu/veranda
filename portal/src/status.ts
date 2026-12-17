import { onMounted, ref } from "vue";
import type { PublicStatus } from "@shared/api";

// 站群状态走 /public/status，这条挂在 Access 外面，不登录也拿得到。
// 取不到就保持 null，页面写「待探测」，不拿假数字凑
export function useStatus() {
  const sites = ref<PublicStatus["sites"] | null>(null);
  const at = ref<string | null>(null);

  onMounted(async () => {
    try {
      const res = await fetch("/public/status");
      if (!res.ok) return;

      const body = (await res.json()) as PublicStatus;
      sites.value = body.sites;
      at.value = body.at;
    } catch {
      // 网络断了自己好起来，这一屏先空着
    }
  });

  return { sites, at };
}
