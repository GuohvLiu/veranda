import sites from "../../../shared/sites.json";

// 慢的门槛只写这一处，页面上的"慢"也认这个数
export const SLOW_MS = 400;
const TIMEOUT_MS = 10_000;

export interface Hit {
  id: string;
  status: number | null;
  ms: number;
}

// 要探谁从 sites.json 来，加第六个站不用动这里
export const targets = sites.map((s) => ({ id: s.id, host: s.host }));

async function hit(id: string, host: string): Promise<Hit> {
  const t0 = Date.now();
  try {
    // HEAD 不读正文，响应头到手就结束，这个耗时基本就是 TTFB
    const res = await fetch(`https://${host}/`, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "veranda-probe" }
    });
    return { id, status: res.status, ms: Date.now() - t0 };
  } catch {
    // 连不上、超时、证书坏了都归成没有状态码
    return { id, status: null, ms: Date.now() - t0 };
  }
}

export function probeAll(): Promise<Hit[]> {
  return Promise.all(targets.map((t) => hit(t.id, t.host)));
}

export function toneOf(hit: Hit): "ok" | "slow" | "fail" {
  if (hit.status === null || hit.status >= 400) return "fail";
  return hit.ms > SLOW_MS ? "slow" : "ok";
}
