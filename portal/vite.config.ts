import { fileURLToPath, URL } from "node:url";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 标题写在 site.json 里，这里读出来塞进 index.html，
// 免得 html 里再抄一遍名字
const site = JSON.parse(readFileSync(fileURLToPath(new URL("../shared/site.json", import.meta.url)), "utf-8")) as {
  name: string;
};

export default defineConfig({
  plugins: [
    vue(),
    {
      name: "veranda-title",
      transformIndexHtml: (html) => html.replace("%TITLE%", site.name)
    }
  ],
  base: "/",
  resolve: {
    alias: {
      "@shared": fileURLToPath(new URL("../shared", import.meta.url))
    }
  },
  server: { port: 5173, strictPort: true },
  build: {
    outDir: "../dist",
    emptyOutDir: false
  }
});
