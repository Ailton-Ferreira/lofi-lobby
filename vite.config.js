import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { defineConfig } from "vite";
import { TOWN } from "./src/town-assets.js";

export default defineConfig({
  publicDir: "public",
  plugins: [{
    name: "town-gzip",
    apply: "build",
    generateBundle() {
      const model = new URL(TOWN.fbx, "file:///");
      if (model.protocol !== "file:" || model.host) return;
      const modelUrl = new URL(`./public${model.pathname}`, import.meta.url);
      if (!existsSync(modelUrl)) return;
      const source = gzipSync(readFileSync(modelUrl), { level: 9 });
      const fileName = `${decodeURIComponent(model.pathname.slice(1))}.gz`;
      this.emitFile({ type: "asset", fileName, source });
    },
  }],
  server: {
    // em dev, /ws/* vai pro wrangler (Worker + Durable Object) na porta 8787
    proxy: { "/ws": { target: "ws://localhost:8787", ws: true }, "/api": "http://localhost:8787" },
  },
});
