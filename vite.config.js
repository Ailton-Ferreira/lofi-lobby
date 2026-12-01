import { defineConfig } from "vite";

export default defineConfig({
  publicDir: "public",
  build: {
    rollupOptions: {
      output: {
        // three.js in a file of its own: it changes only when the three package is updated, so after a
        // deploy a returning player's browser keeps it and downloads just the game's code again
        manualChunks: (id) => (id.includes("/node_modules/three/") ? "three" : undefined),
      },
    },
  },
  server: {
    // em dev, /ws/* vai pro wrangler (Worker + Durable Object) na porta 8787
    proxy: { "/ws": { target: "ws://localhost:8787", ws: true }, "/api": "http://localhost:8787" },
  },
});
