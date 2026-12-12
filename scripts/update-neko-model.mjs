// Atualiza a cópia da biblioteca do Neko Model a partir de um build local do repositório.
// Uso: npm run update:neko-model -- ../neko-model 1.14.0
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [source = "../neko-model", version] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error("Informe a versão. Ex.: npm run update:neko-model -- ../neko-model 1.14.0");
  process.exit(1);
}
const bundle = resolve(source, "dist/chen-er.es.js");
const types = resolve(source, "dist/index.d.ts");
for (const file of [bundle, types]) {
  if (!existsSync(file)) {
    console.error(`Arquivo não encontrado: ${file}\nRode "npm run build:lib" no Neko Model antes.`);
    process.exit(1);
  }
}
const code = readFileSync(bundle, "utf8").replace(/^\/\/# sourceMappingURL.*\r?\n?/m, "");
const dir = join("vendor/neko-model", version);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "neko-model.mjs"), code);
writeFileSync(join(dir, "neko-model.d.mts"), readFileSync(types));
writeFileSync(
  "vendor/neko-model/version.json",
  JSON.stringify({ version, sha256: createHash("sha256").update(code).digest("hex") }, null, 2) + "\n"
);
console.log(`Neko Model ${version} copiado. Ajuste o caminho em src/model/neko.ts, apague a versão antiga e rode "npm test".`);
