import type { Monitor, MonitorCell, MonitorRow, MonitorSpread } from "../../../shared/api";
import siteInfo from "../../../shared/site.json";
import { notify } from "./alert";
import { probeAll, SLOW_MS, targets, toneOf, type Hit } from "./probe";

const KEY = "health";
const KEEP_DAYS = 30;
const SLOTS = 48;
const SLOT_MS = 30 * 60 * 1000;
const PER_DAY = (24 * 60) / 5;
// 同一个键每秒只让写一次，重复触发靠这个间隔挡掉
const MIN_GAP = 55 * 1000;
const KEEP_ALERTS = 200;

interface Round {
  at: string;
  probes: Hit[];
}

interface SiteState {
  fail: number;
  level: "ok" | "warn" | "bad";
  since: string | null;
}

interface AlertLog {
  at: string;
  id: string;
  text: string;
  tone: "bad" | "warn" | "ok";
}

interface Health {
  rounds: Round[];
  state: Record<string, SiteState>;
  alerts: AlertLog[];
}

async function read(env: Env): Promise<Health> {
  const raw = await env.HEALTH.get(KEY);
  if (!raw) return { rounds: [], state: {}, alerts: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<Health>;
    return {
      rounds: parsed.rounds ?? [],
      state: parsed.state ?? {},
      alerts: parsed.alerts ?? []
    };
  } catch {
    // 存坏了当空的算，下一轮会盖回去
    return { rounds: [], state: {}, alerts: [] };
  }
}

// 门户只要「活着没、多快」，把最后一轮原样递出去，不再算那四十八格
export async function latestRound(env: Env): Promise<Round | null> {
  const health = await read(env);
  return health.rounds[health.rounds.length - 1] ?? null;
}

// 单次故障记黄，连着三次才转红并发信；恢复时补一条
export async function runRound(env: Env, now = Date.now()) {
  const health = await read(env);
  const last = health.rounds[health.rounds.length - 1];

  if (last && now - Date.parse(last.at) < MIN_GAP) {
    return { skipped: true as const };
  }

  const at = new Date(now).toISOString();
  const probes = await probeAll();

  health.rounds.push({ at, probes });

  const floor = now - KEEP_DAYS * 86400 * 1000;
  health.rounds = health.rounds.filter((r) => Date.parse(r.at) >= floor);

  for (const hit of probes) {
    const site = health.state[hit.id] ?? { fail: 0, level: "ok" as const, since: null };
    const tone = toneOf(hit);

    if (tone === "fail") {
      site.fail += 1;
      site.since ??= at;
      if (site.fail >= 3) {
        if (site.level !== "bad") {
          site.level = "bad";
          const text = `${hit.id} 连续 ${site.fail} 次没打通，最近一次耗时 ${hit.ms} ms`;
          health.alerts.unshift({ at, id: hit.id, text, tone: "bad" });
          await notify(env, text);
        }
      } else {
        site.level = "warn";
      }
    } else {
      if (site.level === "bad") {
        health.alerts.unshift({
          at,
          id: hit.id,
          text: `${hit.id} 恢复，上一轮还是不通`,
          tone: "ok"
        });
      }
      site.fail = 0;
      site.level = "ok";
      site.since = null;
    }

    health.state[hit.id] = site;
  }

  health.alerts = health.alerts.slice(0, KEEP_ALERTS);

  await env.HEALTH.put(KEY, JSON.stringify(health));
  return { skipped: false as const, at, count: probes.length };
}

const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);
const avg = (nums: number[]) => (nums.length ? Math.round(sum(nums) / nums.length) : 0);

function pct(nums: number[], p: number): number {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
}

// 五个站都挂在同一个区域下，共用的那张证书哪天到期，它们就哪天到期；
// 一小时问一次够了，没必要每回打开页面都去戳一遍接口
const CERT_TTL = 60 * 60 * 1000;
const certCache: { at: number; days: number | null } = { at: 0, days: null };

async function readCertDays(env: Env, now: number): Promise<number | null> {
  if (now - certCache.at < CERT_TTL) return certCache.days;

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CF_ZONE_ID}/ssl/certificate_packs?status=active`,
      { headers: { authorization: `Bearer ${env.CF_API_TOKEN}` } }
    );
    const body = (await res.json()) as {
      success?: boolean;
      result?: { certificates?: { expires_on?: string }[] }[];
    };
    const stamps = (body.result ?? [])
      .flatMap((p) => p.certificates ?? [])
      .map((c) => (c.expires_on ? Date.parse(c.expires_on) : NaN))
      .filter((t) => Number.isFinite(t));

    // 先到期的那张才要紧，排在后面的不用管
    const days = stamps.length ? Math.floor((Math.min(...stamps) - now) / 86400000) : null;
    certCache.at = now;
    certCache.days = days;
    return days;
  } catch (err) {
    console.log("证书到期没读到", String(err));
    certCache.at = now;
    certCache.days = null;
    return null;
  }
}

export async function buildMonitor(env: Env): Promise<Monitor> {
  const health = await read(env);
  const { rounds } = health;
  const now = Date.now();
  const cert = await readCertDays(env, now);

  const anchor = rounds.length ? Date.parse(rounds[rounds.length - 1].at) : now;
  const start = Math.floor(anchor / SLOT_MS) * SLOT_MS - (SLOTS - 1) * SLOT_MS;

  // 一次扫过去把 (站点, 格子) 归堆，省得每格重扫一遍
  const grid = new Map<string, { ms: number[]; fail: boolean }>();
  for (const round of rounds) {
    const slot = Math.floor((Date.parse(round.at) - start) / SLOT_MS);
    if (slot < 0 || slot >= SLOTS) continue;
    for (const hit of round.probes) {
      const key = `${hit.id}|${slot}`;
      const bucket = grid.get(key) ?? { ms: [], fail: false };
      bucket.ms.push(hit.ms);
      if (toneOf(hit) === "fail") bucket.fail = true;
      grid.set(key, bucket);
    }
  }

  const dayOf = (t: number) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: siteInfo.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(t);

  const todayLabel = dayOf(now);
  const okMs: number[] = [];
  const bySite = new Map<string, number[]>();
  let total = 0;
  let failed = 0;
  let today = 0;

  for (const round of rounds) {
    const isToday = dayOf(Date.parse(round.at)) === todayLabel;
    for (const hit of round.probes) {
      total += 1;
      if (isToday) today += 1;
      if (toneOf(hit) === "fail") {
        failed += 1;
        continue;
      }
      okMs.push(hit.ms);
      const bucket = bySite.get(hit.id) ?? [];
      bucket.push(hit.ms);
      bySite.set(hit.id, bucket);
    }
  }

  const sorted = [...okMs].sort((a, b) => a - b);
  const cut = Math.floor(sorted.length * 0.05);
  const trimmed = sorted.slice(0, Math.max(sorted.length - cut, 1));

  const perSite = targets.map((t) => ({ id: t.id, ms: avg(bySite.get(t.id) ?? []) }));
  const peakId = perSite.filter((s) => s.ms > 0).sort((a, b) => b.ms - a.ms)[0]?.id ?? null;

  const lastOf = (id: string): Hit | null => {
    for (let i = rounds.length - 1; i >= 0; i -= 1) {
      const found = rounds[i].probes.find((p) => p.id === id);
      if (found) return found;
    }
    return null;
  };

  const rows: MonitorRow[] = targets.map((t) => {
    const cells: MonitorCell[] = Array.from({ length: SLOTS }, (_, i) => {
      const at = new Date(start + i * SLOT_MS).toISOString();
      const bucket = grid.get(`${t.id}|${i}`);
      if (!bucket) return { at, tone: "none" as const, ms: null };
      const ms = avg(bucket.ms);
      const tone = bucket.fail ? "fail" : ms > SLOW_MS ? "slow" : "ok";
      return { at, tone, ms };
    });

    const own = rounds.flatMap((r) => r.probes.filter((p) => p.id === t.id));
    const alive = own.filter((p) => toneOf(p) !== "fail").length;
    const last = lastOf(t.id);
    const state = health.state[t.id];

    return {
      id: t.id,
      host: t.host,
      cells,
      uptime: own.length ? Number(((alive / own.length) * 100).toFixed(2)) : null,
      status: last?.status ?? null,
      ms: last?.ms ?? null,
      fail: state?.fail ?? 0,
      verdict: last ? toneOf(last) : "none",
      certDays: cert
    };
  });

  const since24 = anchor - 24 * 60 * 60 * 1000;
  const spread: MonitorSpread[] = targets.map((t) => {
    const nums = rounds
      .filter((r) => Date.parse(r.at) >= since24)
      .flatMap((r) => r.probes.filter((p) => p.id === t.id && toneOf(p) !== "fail").map((p) => p.ms));
    return { id: t.id, p50: pct(nums, 0.5), p95: pct(nums, 0.95) };
  });

  const alerts = health.alerts.filter((a) => Date.parse(a.at) >= now - KEEP_DAYS * 86400 * 1000);
  const open = targets.filter((t) => health.state[t.id]?.level === "bad").length;
  const openAt = alerts.find((a) => a.tone === "bad")?.at ?? null;
  const size = `${(new TextEncoder().encode(JSON.stringify(health)).length / 1024).toFixed(1)} KB`;

  return {
    at: new Date(now).toISOString(),
    kpi: {
      availability: total ? Number(((1 - failed / total) * 100).toFixed(2)) : 0,
      failed,
      total,
      avgMs: avg(okMs),
      trimmedMs: avg(trimmed),
      peakId,
      today,
      rounds: PER_DAY,
      open,
      openAt
    },
    rows,
    spread,
    alerts: alerts.slice(0, 10),
    retention: { rounds: rounds.length, days: KEEP_DAYS, size }
  };
}
