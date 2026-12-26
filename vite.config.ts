import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { buildSitemapXml } from "./src/sitemap.ts";
import { canonicalBaseUrl } from "./src/seo-config.ts";
import type { Plugin } from "vite";

// Release-tag bundle paths so browsers cannot reuse a cached SPA fallback page
// from an earlier Workers deployment for a previously missing hashed asset.
const releaseTag = Date.now().toString(36);

const sitemapPlugin: Plugin = {
  name: "generate-sitemap-from-app-data",
  configureServer(server) {
    server.middlewares.use("/sitemap.xml", (_request, response) => {
      response.statusCode = 200;
      response.setHeader("Content-Type", "application/xml; charset=utf-8");
      response.end(buildSitemapXml());
    });
  },
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "sitemap.xml",
      source: buildSitemapXml(),
    });
  },
};

const canonicalBasePlugin: Plugin = {
  name: "inject-canonical-base",
  transformIndexHtml(html) {
    return html.replaceAll("%CANONICAL_BASE_URL%", canonicalBaseUrl);
  },
};

export default defineConfig({
  plugins: [react(), sitemapPlugin, canonicalBasePlugin],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: `assets/[name]-[hash]-${releaseTag}.js`,
        chunkFileNames: `assets/[name]-[hash]-${releaseTag}.js`,
        assetFileNames: `assets/[name]-[hash]-${releaseTag}[extname]`,
        manualChunks(id) {
          if (id.includes("src/data/current.ts")) {
            return "tournament-seed";
          }
        },
      },
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
    clearMocks: true,
    testTimeout: 30000,
  },
});
