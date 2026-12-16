import { Hono } from "hono";
import api from "./api";
import { runRound } from "./monitor/store";

const app = new Hono<{ Bindings: Env }>();

app.route("/api", api);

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
