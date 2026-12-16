import { Hono } from "hono";
import api from "./api";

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

export default app;
