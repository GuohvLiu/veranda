import type { MiddlewareHandler } from "hono";

// 边缘那道 Access 已经拦过一次，这里再自己校一遍令牌。
// 校不过就回 401，不给下游任何机会
const HEADER = "Cf-Access-Jwt-Assertion";
const KEY_TTL = 60 * 60 * 1000;

interface Jwk extends JsonWebKey {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
}

interface Claims {
  aud: string | string[];
  iss: string;
  exp: number;
  nbf?: number;
  email?: string;
}

// 签名一年也换不了几次，拉到实例内存里存着，过期再取
let vault: { at: number; keys: Jwk[] } | null = null;

function decode(part: string): Uint8Array {
  const raw = part.replace(/-/g, "+").replace(/_/g, "/");
  const pad = raw.padEnd(raw.length + ((4 - (raw.length % 4)) % 4), "=");
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

const plain = (part: string) => new TextDecoder().decode(decode(part));

async function keysOf(issuer: string): Promise<Jwk[]> {
  const now = Date.now();
  if (vault && now - vault.at < KEY_TTL) return vault.keys;

  const res = await fetch(`${issuer}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`certs ${res.status}`);

  const body = (await res.json()) as { keys?: Jwk[] };
  if (!body.keys?.length) throw new Error("certs empty");

  vault = { at: now, keys: body.keys };
  return body.keys;
}

async function check(token: string, team: string, aud: string): Promise<Claims | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [head, body, sig] = parts;
  const header = JSON.parse(plain(head)) as { alg?: string; kid?: string };
  // 只认 RS256，别的算法一律当伪造
  if (header.alg !== "RS256" || !header.kid) return null;

  const issuer = `https://${team}`;
  const jwk = (await keysOf(issuer)).find((k) => k.kid === header.kid);
  if (!jwk) return null;

  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true } as JsonWebKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    decode(sig),
    new TextEncoder().encode(`${head}.${body}`)
  );
  if (!ok) return null;

  const claims = JSON.parse(plain(body)) as Claims;
  const now = Math.floor(Date.now() / 1000);
  if (!claims.exp || claims.exp <= now) return null;
  if (claims.nbf && claims.nbf > now) return null;
  if (claims.iss !== issuer) return null;

  // aud 可能是字符串，也可能是数组，两种都得认
  const list = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!list.includes(aud)) return null;

  return claims;
}

export const accessGuard: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const { ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: aud, DEV_BYPASS: dev } = c.env;

  // 本地没有 Access 那一层，靠 .dev.vars 打开这条旁路。
  // 线上不设这个值，缺配置就直接挡，宁可打不开也不要敞着
  if (dev === "1") {
    await next();
    return;
  }

  if (!team || !aud) return c.json({ error: "unauthorized" }, 401);

  const token = c.req.header(HEADER);
  if (!token) return c.json({ error: "unauthorized" }, 401);

  try {
    if (!(await check(token, team, aud))) {
      return c.json({ error: "unauthorized" }, 401);
    }
  } catch {
    // 证书拉不到、令牌格式不对，一律按没通过处理
    return c.json({ error: "unauthorized" }, 401);
  }

  await next();
};
