import { readFileSync, statSync } from "node:fs";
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

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

/** Reúne em licencas.txt as licenças de tudo que vai para o site. */
function thirdPartyLicenses(): string {
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
    packages: Record<string, { version: string; license?: string; dev?: boolean }>;
  };
  const packages = Object.entries(lock.packages).filter(([path, info]) => path && !info.dev);
  return [
    "Neko PG Sim: licenças de terceiros incluídas neste site.",
    "Neko Model (Licença MIT): https://github.com/ricardoteix/neko-model",
    ...packages.map(([path, info]) =>
      [`${path.replace("node_modules/", "")} ${info.version} (${info.license})`, readFileSync(`${path}/LICENSE`, "utf8").trim()].join("\n\n")
    )
  ].join(`\n\n${"=".repeat(72)}\n\n`);
}

const licensesPlugin: Plugin = {
  name: "licenses",
  configureServer(server) {
    server.middlewares.use("/licencas.txt", (_, response) => {
      response.setHeader("Content-Type", "text/plain; charset=utf-8");
      response.end(thirdPartyLicenses());
    });
  },
  generateBundle() {
    // O BOM faz o navegador ler os acentos corretamente em um .txt sem codificação declarada
    this.emitFile({ type: "asset", fileName: "licencas.txt", source: `\uFEFF${thirdPartyLicenses()}` });
  }
};

export default defineConfig({
  base: "./",
  define: { __ASSET_SIZES__: JSON.stringify(assetSizes), __APP_VERSION__: JSON.stringify(version) },
  plugins: [cspPlugin, licensesPlugin],
  worker: { format: "es" },
  optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  build: { target: "es2022", chunkSizeWarningLimit: 900 }
});
