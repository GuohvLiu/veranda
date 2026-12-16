import type { MiddlewareHandler } from "hono";

// 这一章只确认请求里带了 Access 的令牌，真验签放到上线前。
// 线上这层由 Cloudflare 自己补头，本地开发靠 vite 代理塞一个假的
export const accessGuard: MiddlewareHandler = async (c, next) => {
  if (!c.req.header("Cf-Access-Jwt-Assertion")) {
    return c.json({ error: "unauthorized" }, 401);
  }
  await next();
};
