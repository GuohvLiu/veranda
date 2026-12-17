import type {
  CertItem,
  Cloudflare,
  DnsRow,
  ScriptItem,
  SettingItem,
  StorageItem,
  Usage,
  UsageDay
} from "../../../shared/api";

// 云上这页只读。token 给的是只读权限，问什么都行，改不了东西
const API = "https://api.cloudflare.com/client/v4";
const DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

interface ZoneBody {
  name: string;
  status: string;
  plan: { name: string };
}

interface DnsBody {
  name: string;
  type: string;
  content: string;
  proxied: boolean;
}

interface SettingBody {
  id: string;
  value: unknown;
}

interface PackBody {
  id: string;
  type: string;
  status: string;
  hosts: string[];
  certificates: { expires_on: string }[];
}

interface ScriptBody {
  id: string;
  modified_on: string;
}

interface D1Body {
  name: string;
  file_size: number;
}

interface R2Body {
  buckets: { name: string; creation_date: string }[];
}

interface KvBody {
  id: string;
  title: string;
}

// 一个端点挂了只让它自己空着，别把整页拖黑
async function ask<T>(env: Env, path: string): Promise<T | null> {
  try {
    const res = await fetch(API + path, {
      headers: { authorization: `Bearer ${env.CF_API_TOKEN}` }
    });

    if (!res.ok) {
      console.log(`cloudflare ${path} 回了 ${res.status}`);
      return null;
    }

    const body = (await res.json()) as { success?: boolean; result?: T };
    return body.success && body.result !== undefined ? body.result : null;
  } catch (err) {
    console.log(`cloudflare ${path} 没连上`, String(err));
    return null;
  }
}

const settingOf = (list: SettingBody[], id: string) => list.find((s) => s.id === id)?.value;

// 上游给的是 full、on、1.0 这种原样值，中文说法在前端配置里翻
function settingsOf(list: SettingBody[]): SettingItem[] {
  const items: SettingItem[] = [];

  const ssl = settingOf(list, "ssl");
  if (typeof ssl === "string") items.push({ key: "ssl", value: ssl, flag: null, num: null });

  const tls = settingOf(list, "min_tls_version");
  if (typeof tls === "string") items.push({ key: "minTls", value: tls, flag: null, num: null });

  const switchOf = (key: SettingItem["key"], id: string) => {
    const v = settingOf(list, id);
    if (typeof v === "string") items.push({ key, value: v, flag: v === "on", num: null });
  };

  switchOf("alwaysHttps", "always_use_https");
  switchOf("tls13", "tls_1_3");
  switchOf("http3", "http3");
  switchOf("brotli", "brotli");

  const hsts = settingOf(list, "security_header") as
    | { strict_transport_security?: { enabled?: boolean; max_age?: number } }
    | undefined;
  const h = hsts?.strict_transport_security;

  if (h) {
    items.push({
      key: "hsts",
      value: h.enabled ? "on" : "off",
      flag: Boolean(h.enabled),
      num: typeof h.max_age === "number" ? h.max_age : null
    });
  }

  return items;
}

function certsOf(list: PackBody[], zone: string): CertItem[] {
  const rows: CertItem[] = list.map((p) => ({
    id: p.id,
    // hosts 头一条都是裸域，认不出是哪个站，取它自己那条子域来标
    host: p.hosts.find((h) => h !== zone) ?? p.hosts[0] ?? zone,
    kind: p.type === "universal" ? "universal" : "advanced",
    status: p.status,
    expires: p.certificates?.[0]?.expires_on ?? ""
  }));

  // 通用证书留一条在用的就行，backup_issued 那份是备胎，摆出来只是噪音
  const universal = rows.filter((r) => r.kind === "universal" && r.status === "active").slice(0, 1);
  const advanced = rows.filter((r) => r.kind === "advanced" && r.status === "active");

  return [...advanced, ...universal].sort((a, b) => a.expires.localeCompare(b.expires));
}

const USAGE = `query ($a: string, $from: Date, $to: Date) {
  viewer {
    accounts(filter: { accountTag: $a }) {
      workers: workersInvocationsAdaptive(limit: 10, filter: { date_geq: $from, date_leq: $to }) {
        sum { requests }
        dimensions { date }
      }
      d1: d1AnalyticsAdaptiveGroups(limit: 100, filter: { date_geq: $from, date_leq: $to }) {
        sum { rowsRead rowsWritten }
      }
      kv: kvOperationsAdaptiveGroups(limit: 100, filter: { date_geq: $from, date_leq: $to }) {
        sum { requests }
      }
      r2: r2OperationsAdaptiveGroups(limit: 100, filter: { date_geq: $from, date_leq: $to }) {
        sum { requests }
      }
    }
  }
}`;

interface UsageBody {
  workers: { sum: { requests: number }; dimensions: { date: string } }[];
  d1: { sum: { rowsRead: number; rowsWritten: number } }[];
  kv: { sum: { requests: number } }[];
  r2: { sum: { requests: number } }[];
}

async function usageOf(env: Env, today: string): Promise<Usage | null> {
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - (DAYS - 1) * DAY_MS).toISOString().slice(0, 10);

  try {
    const res = await fetch(`${API}/graphql`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.CF_API_TOKEN}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({ query: USAGE, variables: { a: env.CF_ACCOUNT_ID, from, to: today } })
    });

    if (!res.ok) {
      console.log(`graphql 回了 ${res.status}`);
      return null;
    }

    const body = (await res.json()) as {
      data?: { viewer: { accounts: UsageBody[] } };
      errors?: { message: string }[];
    };

    if (body.errors?.length) {
      console.log("graphql 报错", body.errors[0].message);
      return null;
    }

    const acct = body.data?.viewer.accounts[0];
    if (!acct) return null;

    // 按天那张表顺序不保证，自己排一遍再铺柱子
    const workers: UsageDay[] = acct.workers
      .map((w) => ({ date: w.dimensions.date, requests: w.sum.requests }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const ops = (rows: { sum: { requests: number } }[]) => rows.reduce((n, r) => n + r.sum.requests, 0);

    return {
      workers,
      today: workers.find((w) => w.date === today)?.requests ?? 0,
      d1Read: acct.d1.reduce((n, r) => n + r.sum.rowsRead, 0),
      d1Written: acct.d1.reduce((n, r) => n + r.sum.rowsWritten, 0),
      kvOps: ops(acct.kv),
      r2Ops: ops(acct.r2)
    };
  } catch (err) {
    console.log("graphql 没连上", String(err));
    return null;
  }
}

export async function cloudflareOf(env: Env): Promise<Cloudflare> {
  const at = Date.now();
  const today = new Date(at - (at % DAY_MS)).toISOString().slice(0, 10);
  const zone = env.CF_ZONE_ID;
  const acct = env.CF_ACCOUNT_ID;

  const [facts, dns, settings, packs, scripts, d1, r2, kv, usage] = await Promise.all([
    ask<ZoneBody>(env, `/zones/${zone}`),
    ask<DnsBody[]>(env, `/zones/${zone}/dns_records?per_page=100`),
    ask<SettingBody[]>(env, `/zones/${zone}/settings`),
    ask<PackBody[]>(env, `/zones/${zone}/ssl/certificate_packs?status=all`),
    ask<ScriptBody[]>(env, `/accounts/${acct}/workers/scripts`),
    ask<D1Body[]>(env, `/accounts/${acct}/d1/database`),
    ask<R2Body>(env, `/accounts/${acct}/r2/buckets`),
    ask<KvBody[]>(env, `/accounts/${acct}/storage/kv/namespaces`),
    usageOf(env, today)
  ]);

  const storage: StorageItem[] = [
    ...(d1 ?? []).map((d) => ({ key: "d1" as const, name: d.name, size: d.file_size, since: null })),
    ...(r2?.buckets ?? []).map((b) => ({ key: "r2" as const, name: b.name, size: null, since: b.creation_date })),
    ...(kv ?? []).map((k) => ({ key: "kv" as const, name: k.title, size: null, since: null }))
  ];

  const dnsRows: DnsRow[] = (dns ?? []).map((r) => ({
    name: r.name,
    type: r.type,
    content: r.content,
    proxied: r.proxied
  }));

  const scriptRows: ScriptItem[] = (scripts ?? [])
    .map((s) => ({ id: s.id, updated: s.modified_on }))
    .sort((a, b) => b.updated.localeCompare(a.updated));

  return {
    at: new Date(at).toISOString(),
    // 区域名从接口来，取不到就空着，不写死一个域名在这儿
    facts: { zone: facts?.name ?? "", plan: facts?.plan.name ?? "", status: facts?.status ?? "" },
    usage,
    settings: settingsOf(settings ?? []),
    certs: certsOf(packs ?? [], facts?.name ?? ""),
    dns: dnsRows,
    storage,
    scripts: scriptRows
  };
}
