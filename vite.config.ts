import path from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";

// 纯前端离线交付：构建产物内联为单个 dist/index.html，可直接双击打开（file://）
export default defineConfig({
  base: "./",
  plugins: [vue(), viteSingleFile()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: { host: "127.0.0.1", port: 5183, open: false },
  build: {
    target: "es2020",
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 2000,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.spec.ts"],
  },
});
