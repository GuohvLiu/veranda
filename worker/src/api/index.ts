import { Hono } from "hono";
import { accessGuard } from "../middleware/access";
import { buildMonitor, runRound } from "../monitor/store";
import { cloudflareOf } from "./cloudflare";
import { detailOf, overviewOf } from "./stats";

const api = new Hono<{ Bindings: Env }>();

api.use("*", accessGuard);

// 取不到就照实说取不到，宁可页面报错也不拿样例顶上
api.get("/overview", async (c) => {
  try {
    return c.json(await overviewOf(c.env));
  } catch (err) {
    console.error("overview failed", err);
    return c.json({ error: "upstream" }, 502);
  }
});

api.get("/sites/:id", async (c) => {
  try {
    const detail = await detailOf(c.env, c.req.param("id"));
    return detail ? c.json(detail) : c.json({ error: "not_found" }, 404);
  } catch (err) {
    console.error("site detail failed", err);
    return c.json({ error: "upstream" }, 502);
  }
});

api.get("/cloudflare", async (c) => {
  try {
    return c.json(await cloudflareOf(c.env));
  } catch (err) {
    console.error("cloudflare failed", err);
    return c.json({ error: "upstream" }, 502);
  }
});

api.get("/monitor", async (c) => c.json(await buildMonitor(c.env)));

// 手动探一次，页面右上那个按钮走这里
api.post("/monitor/probe", async (c) => c.json(await runRound(c.env)));

export default api;
