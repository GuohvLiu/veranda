import { Hono } from "hono";
import type { PublicStatus } from "../../shared/api";
import sites from "../../shared/sites.json";
import api from "./api";
import { latestRound, runRound } from "./monitor/store";
import { toneOf } from "./monitor/probe";

const app = new Hono<{ Bindings: Env }>();

app.route("/api", api);

// 门户那块状态挂在 /api 外面：Access 只认 /console 与 /api 四条路径，
// 站群状态得让没登录的人也能看到，所以单独开一条只读的路
app.get("/public/status", async (c) => {
  const round = await latestRound(c.env);
  const body: PublicStatus = {
    at: round?.at ?? new Date().toISOString(),
    sites: sites.map((site) => {
      const hit = round?.probes.find((p) => p.id === site.id);
      const up = hit ? toneOf(hit) !== "fail" : false;
      return { id: site.id, host: site.host, online: up, ms: up && hit ? hit.ms : null };
    })
  };
  return c.json(body);
});

// 少个斜杠时，页面里的相对路径会解析到站根，资源全 404，先补上再走
app.get("/console", (c) => c.redirect("/console/", 301));

// 控制台内部的深链接刷新，把入口页递回去。
// assets 目录下真没有的文件不这么干，缺的 js 还是老实 404
app.get("/console/*", (c) => {
  if (c.req.path.startsWith("/console/assets/")) return c.notFound();
  return c.env.ASSETS.fetch(new URL("/console/index.html", c.req.url).toString());
});

export default {
  fetch: app.fetch,
  // 每 5 分钟一轮，探完写回 KV；写不进去也只记一行日志，不往外抛
  scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      runRound(env)
        .then((r) => {
          console.log(r.skipped ? "跳过：这一轮已经记过" : `记下 ${r.count} 条探测`);
        })
        .catch((err) => {
          console.log("这一轮没跑完", String(err));
        })
    );
  }
} satisfies ExportedHandler<Env>;
