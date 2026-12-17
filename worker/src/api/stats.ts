import type {
  DayPair,
  KnownMoves,
  Overview,
  PathRow,
  SiteDetail,
  SiteKpi,
  SiteRow,
  StatusSlice,
  TrendSeries
} from "../../../shared/api";
import sites from "../../../shared/sites.json";

// 总览和站点详情都从这一套 GraphQL 取，一次问齐，拿回来按 host 拆
const ENDPOINT = "https://api.cloudflare.com/client/v4/graphql";

// 趋势图七根柱子，热点图之外别再加
const DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const GB = 1024 ** 3;
const MB = 1024 ** 2;

// 路径榜只留前几行，再多也放不下
const TOP_PATHS = 8;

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
  dimensions: { date: string; clientRequestHttpHost: string; edgeResponseStatus: number };
  avg: { sampleInterval: number };
}

interface HostPath {
  count: number;
  dimensions: { clientRequestHttpHost: string; clientRequestPath: string };
  avg: { sampleInterval: number };
}

interface StatusHit {
  count: number;
  dimensions: { edgeResponseStatus: number };
  sum: { edgeResponseBytes: number };
  avg: { sampleInterval: number };
}

interface HostHit {
  count: number;
  dimensions: { clientRequestHttpHost: string; edgeResponseStatus: number };
  avg: { sampleInterval: number };
}

interface Payload {
  daily: Daily[];
  byDay: HostDay[];
  status: HostStatus[];
  byPath: HostPath[];
  yes: StatusHit[];
  yesByHost: HostHit[];
}

// 日汇总给准数，其余四组是采样，回来乘 sampleInterval
// 状态那一组按「天 + host + 码」拆，七天窗口一次拿完，详情页切某一天不用再问
const QUERY = `query ($zone: string, $from: Date, $to: Date, $w0: Time, $t0: Time, $t1: Time, $y0: Time, $ys: Time) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      daily: httpRequests1dGroups(limit: 30, filter: { date_geq: $from, date_lt: $to }, orderBy: [date_ASC]) {
        dimensions { date }
        sum { requests bytes cachedRequests }
        uniq { uniques }
      }
      byDay: httpRequestsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $w0, datetime_lt: $t1, requestSource: "eyeball" }) {
        count
        dimensions { date clientRequestHttpHost }
        sum { edgeResponseBytes }
        avg { sampleInterval }
      }
      status: httpRequestsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $w0, datetime_lt: $t1, requestSource: "eyeball" }) {
        count
        dimensions { date clientRequestHttpHost edgeResponseStatus }
        avg { sampleInterval }
      }
      byPath: httpRequestsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $t0, datetime_lt: $t1, requestSource: "eyeball" }) {
        count
        dimensions { clientRequestHttpHost clientRequestPath }
        avg { sampleInterval }
      }
      yes: httpRequestsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $y0, datetime_lt: $ys, requestSource: "eyeball" }) {
        count
        dimensions { edgeResponseStatus }
        sum { edgeResponseBytes }
        avg { sampleInterval }
      }
      yesByHost: httpRequestsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $y0, datetime_lt: $ys, requestSource: "eyeball" }) {
        count
        dimensions { clientRequestHttpHost edgeResponseStatus }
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

// 同一个站会出现 :443、:8443 这种带端口的写法，归到裸域上算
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

// 一个 host 一天里，总量与四个码段各多少
interface Tally {
  hits: number;
  s2: number;
  s3: number;
  s4: number;
  s5: number;
}

const blank = (): Tally => ({ hits: 0, s2: 0, s3: 0, s4: 0, s5: 0 });

function addCode(map: Map<string, Tally>, key: string, code: number, hits: number) {
  const t = map.get(key) ?? blank();
  t.hits += hits;
  if (code < 300) t.s2 += hits;
  else if (code < 400) t.s3 += hits;
  else if (code < 500) t.s4 += hits;
  else t.s5 += hits;
  map.set(key, t);
}

const merge = (list: Tally[]): Tally =>
  list.reduce(
    (acc, t) => ({
      hits: acc.hits + t.hits,
      s2: acc.s2 + t.s2,
      s3: acc.s3 + t.s3,
      s4: acc.s4 + t.s4,
      s5: acc.s5 + t.s5
    }),
    blank()
  );

interface Snap {
  at: number;
  today: string;
  dates: string[];
  payload: Payload;
}

// 两个页面共用的取数：时间窗按 UTC 日界切，昨日只取到同一时刻
async function snap(env: Env): Promise<Snap> {
  const at = Date.now();
  const today = dayStart(at);
  const tomorrow = today + DAY_MS;
  const weekStart = today - (DAYS - 1) * DAY_MS;
  const yesterday = today - DAY_MS;
  // 拿昨天从头到"现在这个点"的量做对比，整日比半天会显得今天掉了七成
  const samePoint = yesterday + (at - today);

  const payload = await ask(env, {
    zone: env.CF_ZONE_ID,
    from: dayOf(weekStart),
    to: dayOf(tomorrow),
    w0: iso(weekStart),
    t0: iso(today),
    t1: iso(tomorrow),
    y0: iso(yesterday),
    ys: iso(samePoint)
  });

  return {
    at,
    today: dayOf(at),
    dates: payload.daily.slice(-DAYS).map((d) => d.dimensions.date),
    payload
  };
}

// 七天里每站每天的量，加上今天每站的码段
function split(s: Snap) {
  const days = new Map<string, number>();
  const today = new Map<string, number>();
  const codes = new Map<string, Tally>();
  const todayCodes = new Map<string, Tally>();

  for (const row of s.payload.byDay) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    const host = bare(row.dimensions.clientRequestHttpHost);
    const key = `${row.dimensions.date}|${host}`;

    days.set(key, (days.get(key) ?? 0) + hits);
    if (row.dimensions.date === s.today) {
      today.set(host, (today.get(host) ?? 0) + hits);
    }
  }

  for (const row of s.payload.status) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    const host = bare(row.dimensions.clientRequestHttpHost);
    const key = `${row.dimensions.date}|${host}`;

    addCode(codes, key, row.dimensions.edgeResponseStatus, hits);
    if (row.dimensions.date === s.today) {
      addCode(todayCodes, host, row.dimensions.edgeResponseStatus, hits);
    }
  }

  return { days, today, codes, todayCodes };
}

function topPaths(rows: HostPath[], host: string): PathRow[] {
  const acc = new Map<string, number>();

  for (const row of rows) {
    if (bare(row.dimensions.clientRequestHttpHost) !== host) continue;
    const path = row.dimensions.clientRequestPath || "/";
    acc.set(path, (acc.get(path) ?? 0) + row.count * (row.avg.sampleInterval || 1));
  }

  return [...acc.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_PATHS)
    .map(([path, hits]) => ({ path, requests: Math.round(hits), errors: null, p95: null }));
}

export async function overviewOf(env: Env): Promise<Overview> {
  const s = await snap(env);
  const { days, today, todayCodes } = split(s);

  const all = merge([...todayCodes.values()]);

  let wasHits = 0;
  let wasBad = 0;
  let wasBytes = 0;

  for (const row of s.payload.yes) {
    const hits = row.count * (row.avg.sampleInterval || 1);
    wasHits += hits;
    wasBytes += row.sum.edgeResponseBytes;
    if (row.dimensions.edgeResponseStatus >= 400) wasBad += hits;
  }

  // 今天这行日汇总偶尔还没落库（刚过零点那会儿），真没拿到就退回采样值
  const last = s.payload.daily[s.payload.daily.length - 1];
  const todaySum = last?.dimensions.date === s.today ? last : null;
  const requests = todaySum?.sum.requests ?? Math.round(all.hits);
  const bytes = todaySum?.sum.bytes ?? 0;
  const cached = todaySum?.sum.cachedRequests ?? 0;

  const errorRate = Number(share(all.s4 + all.s5, all.hits).toFixed(4));
  const wasErrorRate = share(wasBad, wasHits);

  const moves: KnownMoves = {
    requests: bump(requests, Math.round(wasHits)),
    traffic: wasHits > 0 ? bump(bytes, wasBytes) : null,
    // 错误率给的是百分点差，不是相对涨幅
    errorRate: wasHits > 0 ? Number(((errorRate - wasErrorRate) * 100).toFixed(2)) : null,
    p95: null
  };

  const rows: SiteRow[] = sites.map((site) => {
    const t = todayCodes.get(site.host) ?? blank();
    return {
      id: site.id,
      requests: Math.round(today.get(site.host) ?? 0),
      errorRate: Number(share(t.s4 + t.s5, t.hits).toFixed(4)),
      errors5xx: Math.round(t.s5),
      errors4xx: Math.round(t.s4),
      // 这轮查询里没有分位那一组，字段先给 null，前端按「没有这一项」处理
      p95: null
    };
  });

  const dates = s.payload.daily.slice(-DAYS).map((d) => short(d.dimensions.date));
  const trend: TrendSeries[] = sites.map((site) => ({
    id: site.id,
    values: s.payload.daily
      .slice(-DAYS)
      .map((d) => Math.round(days.get(`${d.dimensions.date}|${site.host}`) ?? 0))
  }));

  return {
    at: iso(s.at),
    totals: {
      requests,
      ...volume(bytes),
      errorRate,
      // 4xx 大半是扫描器敲门，5xx 才是站点自己的事，分成两条给页面
      errorRate5xx: Number(share(all.s5, all.hits).toFixed(4)),
      errorRate4xx: Number(share(all.s4, all.hits).toFixed(4)),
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

export async function detailOf(env: Env, id: string): Promise<SiteDetail | null> {
  const site = sites.find((s) => s.id === id);
  if (!site) return null;

  const s = await snap(env);
  const { days, codes, todayCodes } = split(s);

  const now = todayCodes.get(site.host) ?? blank();
  const requests = Math.round(now.hits);
  const errors = Math.round(now.s4 + now.s5);

  let was = 0;
  for (const row of s.payload.yesByHost) {
    if (bare(row.dimensions.clientRequestHttpHost) !== site.host) continue;
    was += row.count * (row.avg.sampleInterval || 1);
  }

  const week: DayPair[] = s.dates.map((date) => {
    const t = codes.get(`${date}|${site.host}`) ?? blank();
    return {
      date,
      requests: Math.round(days.get(`${date}|${site.host}`) ?? 0),
      errors: Math.round(t.s4 + t.s5)
    };
  });

  // 可用率只看 5xx。4xx 一大半是扫描器在试路径，不该算成站点挂了
  const availability = Number((1 - share(now.s5, requests)).toFixed(6));

  // 七天里最差那天，没人访问的空天不参与比较
  const lowDay = s.dates.reduce((low, date) => {
    const t = codes.get(`${date}|${site.host}`) ?? blank();
    const hits = days.get(`${date}|${site.host}`) ?? 0;
    const ok = hits > 0 ? 1 - t.s5 / hits : 1;
    return ok < low ? ok : low;
  }, 1);

  const status: StatusSlice[] = [
    { code: "2xx", count: Math.round(now.s2) },
    { code: "3xx", count: Math.round(now.s3) },
    { code: "4xx", count: Math.round(now.s4) },
    { code: "5xx", count: Math.round(now.s5) }
  ];

  const kpi: SiteKpi = {
    requests,
    errorRate: Number(share(errors, requests).toFixed(4)),
    errors,
    errors5xx: Math.round(now.s5),
    p95: null,
    availability,
    lowDay: Number(lowDay.toFixed(6)),
    move: bump(requests, Math.round(was))
  };

  return {
    at: iso(s.at),
    row: {
      id: site.id,
      requests,
      errorRate: kpi.errorRate,
      errors5xx: kpi.errors5xx,
      errors4xx: Math.round(now.s4),
      p95: null
    },
    kpi,
    week,
    status,
    paths: topPaths(s.payload.byPath, site.host),
    // 站点独有的块、发布记录、事故都还没有真源，页面各给一句占位
    extras: [],
    releases: [],
    incidents: []
  };
}
