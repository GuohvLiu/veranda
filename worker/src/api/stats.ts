import type { KnownMoves, Overview, SiteRow, TrendSeries } from "../../../shared/api";
import sites from "../../../shared/sites.json";

// 总览这一页的数字全部从 Cloudflare 的 GraphQL 现取
const ENDPOINT = "https://api.cloudflare.com/client/v4/graphql";

// 趋势图七根柱子，热点图之外别再加
const DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const GB = 1024 ** 3;
const MB = 1024 ** 2;

interface Daily {
  dimensions: { date: string };
  sum: { requests: number; bytes: number; cachedRequests: number };
  uniq: { uniques: number };
}

interface HostDay {
  count: number;
  dimensions: { date: string; clientRequestHttpHost: string };
  sum: { edgeResponseBytes: number };
  avg: { sampleInterval: number };
}

interface HostStatus {
  count: number;
  dimensions: { clientRequestHttpHost: string; edgeResponseStatus: number };
  avg: { sampleInterval: number };
}

interface StatusHit {
  count: number;
  dimensions: { edgeResponseStatus: number };
  sum: { edgeResponseBytes: number };
  avg: { sampleInterval: number };
}

interface Payload {
  daily: Daily[];
  byDay: HostDay[];
  status: HostStatus[];
  yes: StatusHit[];
}

// 一次问齐四组：日汇总、按站点按天、按站点按状态码、昨日同一时段。
// 日汇总给的是准数，另外三组是采样，用 sampleInterval 乘回去
const QUERY = `query ($zone: string, $from: Date, $to: Date, $w0: Time, $t0: Time, $t1: Time, $y0: Time, $ys: Time) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      daily: httpRequests1dGroups(limit: 30, filter: { date_geq: $from, date_lt: $to }, orderBy: [date_ASC]) {
        dimensions { date }
        sum { requests bytes cachedRequests }
        uniq { uniques }
      }
      byDay: httpRequestsAdaptiveGroups(limit: 500, filter: { datetime_geq: $w0, datetime_lt: $t1, requestSource: "eyeball" }) {
        count
        dimensions { date clientRequestHttpHost }
        sum { edgeResponseBytes }
        avg { sampleInterval }
      }
      status: httpRequestsAdaptiveGroups(limit: 500, filter: { datetime_geq: $t0, datetime_lt: $t1, requestSource: "eyeball" }) {
        count
        dimensions { clientRequestHttpHost edgeResponseStatus }
        avg { sampleInterval }
      }
      yes: httpRequestsAdaptiveGroups(limit: 500, filter: { datetime_geq: $y0, datetime_lt: $ys, requestSource: "eyeball" }) {
        count
        dimensions { edgeResponseStatus }
        sum { edgeResponseBytes }
        avg { sampleInterval }
      }
    }
  }
}`;

async function ask(env: Env, variables: Record<string, string>): Promise<Payload> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.CF_API_TOKEN}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ query: QUERY, variables })
  });

  if (!res.ok) throw new Error(`graphql ${res.status}`);

  const body = (await res.json()) as {
    data?: { viewer: { zones: Payload[] } };
    errors?: { message: string }[];
  };

  if (body.errors?.length) throw new Error(body.errors[0].message);

  const zone = body.data?.viewer.zones[0];
  if (!zone) throw new Error("zone not returned");
  return zone;
}

// 图表里同一个站会出现 :443、:8443 这种带端口的写法，归到裸域上算
const bare = (host: string) => host.replace(/:\d+$/, "");

// 日界按 UTC，跟 Cloudflare 自己的日历对齐，页面上那句提示也这么说
const dayStart = (t: number) => t - (t % DAY_MS);
const iso = (t: number) => new Date(t).toISOString();
const dayOf = (t: number) => iso(t).slice(0, 10);
const short = (date: string) => date.slice(5);

const share = (part: number, total: number) => (total > 0 ? part / total : 0);

// 昨儿同一时段是零就没法算涨幅，返回 null 让前端打横杠
const bump = (now: number, was: number) => (was > 0 ? Number((((now - was) / was) * 100).toFixed(1)) : null);

// 今天才几百 K 的时候写 GB 就变成 0.00 了，大单位让位
function volume(bytes: number): { traffic: number; trafficUnit: "GB" | "MB" } {
  const gb = bytes / GB;
  return gb >= 1
    ? { traffic: Number(gb.toFixed(2)), trafficUnit: "GB" }
    : { traffic: Number((bytes / MB).toFixed(1)), trafficUnit: "MB" };
}

export async function overviewOf(env: Env): Promise<Overview> {
  const now = Date.now();
  const today = dayStart(now);
  const tomorrow = today + DAY_MS;
  // 趋势图那七根柱子从六天前的零点起算
  const weekStart = today - (DAYS - 1) * DAY_MS;
  const yesterday = today - DAY_MS;
  // 拿昨天从头到"现在这个点"的量做对比，整日比半天会显得今天掉了七成
  const samePoint = yesterday + (now - today);
  const todayLabel = dayOf(now);

  const zone = await ask(env, {
    zone: env.CF_ZONE_ID,
    from: dayOf(weekStart),
    to: dayOf(tomorrow),
    w0: iso(weekStart),
    t0: iso(today),
    t1: iso(tomorrow),
    y0: iso(yesterday),
    ys: iso(samePoint)
  });

  const todayByHost = new Map<string, number>();
  const errByHost = new Map<string, { bad: number; all: number }>();
  const dayByHost = new Map<string, number>();
  let badAll = 0;
  let allHits = 0;

  for (const row of zone.byDay) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    const host = bare(row.dimensions.clientRequestHttpHost);
    const key = `${row.dimensions.date}|${host}`;

    dayByHost.set(key, (dayByHost.get(key) ?? 0) + hits);
    if (row.dimensions.date === todayLabel) {
      todayByHost.set(host, (todayByHost.get(host) ?? 0) + hits);
    }
  }

  for (const row of zone.status) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    const host = bare(row.dimensions.clientRequestHttpHost);
    const bucket = errByHost.get(host) ?? { bad: 0, all: 0 };

    bucket.all += hits;
    if (row.dimensions.edgeResponseStatus >= 400) bucket.bad += hits;
    errByHost.set(host, bucket);

    allHits += hits;
    if (row.dimensions.edgeResponseStatus >= 400) badAll += hits;
  }

  let wasHits = 0;
  let wasBad = 0;
  let wasBytes = 0;

  for (const row of zone.yes) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    wasHits += hits;
    wasBytes += row.sum.edgeResponseBytes;
    if (row.dimensions.edgeResponseStatus >= 400) wasBad += hits;
  }

  // 今天这行日汇总偶尔还没落库（刚过零点那会儿），真没拿到就退回采样值
  const last = zone.daily[zone.daily.length - 1];
  const todaySum = last?.dimensions.date === todayLabel ? last : null;
  const requests = todaySum?.sum.requests ?? Math.round(allHits);
  const bytes = todaySum?.sum.bytes ?? 0;
  const cached = todaySum?.sum.cachedRequests ?? 0;

  const errorRate = Number(share(badAll, allHits).toFixed(4));
  const wasErrorRate = share(wasBad, wasHits);

  const moves: KnownMoves = {
    requests: bump(requests, Math.round(wasHits)),
    traffic: wasHits > 0 ? bump(bytes, wasBytes) : null,
    // 错误率给的是百分点差，不是相对涨幅
    errorRate: wasHits > 0 ? Number(((errorRate - wasErrorRate) * 100).toFixed(2)) : null,
    p95: null
  };

  const rows: SiteRow[] = sites.map((s) => {
    const err = errByHost.get(s.host);
    return {
      id: s.id,
      requests: Math.round(todayByHost.get(s.host) ?? 0),
      errorRate: Number(share(err?.bad ?? 0, err?.all ?? 0).toFixed(4)),
      // 免费计划的 zone 不开放 TTFB 分位，这个字段先空着
      p95: null
    };
  });

  const dates = zone.daily.slice(-DAYS).map((d) => short(d.dimensions.date));
  const trend: TrendSeries[] = sites.map((s) => ({
    id: s.id,
    values: zone.daily.slice(-DAYS).map((d) => Math.round(dayByHost.get(`${d.dimensions.date}|${s.host}`) ?? 0))
  }));

  return {
    at: iso(now),
    totals: {
      requests,
      ...volume(bytes),
      errorRate,
      p95: null,
      cacheHit: Number(share(cached, requests).toFixed(3)),
      moves
    },
    sites: rows,
    // 用量、告警、发布、预测四块还没接真源，先空着，页面各给一句占位
    quotas: [],
    dates,
    trend,
    alerts: [],
    releases: [],
    forecasts: []
  };
}
