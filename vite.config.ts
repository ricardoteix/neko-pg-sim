import { statSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const dist = "node_modules/@electric-sql/pglite/dist/";
const assetSizes = Object.fromEntries(
  ["pglite.wasm", "initdb.wasm", "pglite.data"].map((name) => [name, statSync(dist + name).size])
);

/** Só recursos do próprio site: impede scripts injetados e o envio de dados para fora. */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'"
].join("; ");

const cspPlugin: Plugin = {
  name: "csp",
  apply: "build",
  transformIndexHtml: () => [
    { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: csp }, injectTo: "head-prepend" }
  ]
};

export default defineConfig({
  base: "./",
  define: { __ASSET_SIZES__: JSON.stringify(assetSizes) },
  plugins: [cspPlugin],
  worker: { format: "es" },
  optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  build: { target: "es2022", chunkSizeWarningLimit: 900 }
});
