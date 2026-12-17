import { fileURLToPath, URL } from "node:url";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

const site = JSON.parse(readFileSync(fileURLToPath(new URL("../shared/site.json", import.meta.url)), "utf-8")) as {
  consoleName: string;
};

export default defineConfig({
  plugins: [
    vue(),
    // 模板里写到哪个 el- 组件就只打哪个，样式一并带上。
    // dts 是给它自动补的类型声明，别手动改
    Components({
      dts: "src/components.d.ts",
      resolvers: [ElementPlusResolver()]
    }),
    {
      name: "veranda-title",
      transformIndexHtml: (html) => html.replace("%TITLE%", site.consoleName)
    },
    {
      name: "veranda-console-slash",
      // 只影响开发服务器：访问 /console 时补个斜杠跳过去。
      // 生产环境靠 Worker 里那条 301，两处各管各的
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === "/console") {
            res.writeHead(301, { Location: "/console/" });
            res.end();
            return;
          }
          next();
        });
      }
    }
  ],

  base: "/console/",
  resolve: {
    alias: {
      "@shared": fileURLToPath(new URL("../shared", import.meta.url))
    }
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
        // 本地没有 Access 这一层，补个假令牌让中间件放行。
        // 线上浏览器不会自己带这个头，靠 Cloudflare 挡在前面
        headers: { "Cf-Access-Jwt-Assertion": "dev" }
      }
    }
  },
  build: {
    outDir: "../dist/console",
    emptyOutDir: true
  }
});
