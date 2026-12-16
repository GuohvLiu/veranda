import { Hono } from "hono";
import { accessGuard } from "../middleware/access";
import { buildMonitor, runRound } from "../monitor/store";
import { cloudflare, overview, site } from "./mock";

const api = new Hono<{ Bindings: Env }>();

api.use("*", accessGuard);

api.get("/overview", (c) => c.json(overview()));

api.get("/sites/:id", (c) => {
  const detail = site(c.req.param("id"));
  return detail ? c.json(detail) : c.json({ error: "not_found" }, 404);
});

api.get("/cloudflare", (c) => c.json(cloudflare()));

api.get("/monitor", async (c) => c.json(await buildMonitor(c.env)));

// 手动探一次，页面右上那个按钮走这里
api.post("/monitor/probe", async (c) => c.json(await runRound(c.env)));

export default api;
