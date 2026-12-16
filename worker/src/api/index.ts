import { Hono } from "hono";
import { accessGuard } from "../middleware/access";
import { overview, site } from "./mock";

const api = new Hono<{ Bindings: Env }>();

api.use("*", accessGuard);

api.get("/overview", (c) => c.json(overview()));

api.get("/sites/:id", (c) => {
  const detail = site(c.req.param("id"));
  return detail ? c.json(detail) : c.json({ error: "not_found" }, 404);
});

export default api;
