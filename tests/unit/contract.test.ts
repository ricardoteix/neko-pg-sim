import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parseLogicalDSL } from "../../src/model/neko";
import { database, ddlOf, EXAMPLES, readExample } from "./helpers";

it("a cópia da biblioteca do Neko Model é a registrada", () => {
  const { version, sha256 } = JSON.parse(readFileSync("vendor/neko-model/version.json", "utf8"));
  const code = readFileSync(`vendor/neko-model/${version}/neko-model.mjs`);
  expect(createHash("sha256").update(code).digest("hex")).toBe(sha256);
});

it.each(EXAMPLES)("%s vira um banco completo", async (name) => {
  const dsl = readExample(`${name}.nkm`);
  const ast = parseLogicalDSL(dsl);
  const { pg, schema } = await database(ddlOf(dsl));
  const names = (kind: string) => schema.tables.filter((t) => t.kind === kind).map((t) => t.name).sort();
  expect(names("table")).toEqual(ast.tables.map((t) => t.id.toLowerCase()).sort());
  expect(names("view")).toEqual((ast.views ?? []).map((v) => v.id).sort());
  for (const table of ast.tables) {
    const created = schema.tables.find((t) => t.name === table.id.toLowerCase())!;
    expect(created.columns.filter((c) => c.isFk).map((c) => c.name)).toEqual(
      table.columns.filter((c) => c.isFk).map((c) => c.name)
    );
    expect(created.columns.filter((c) => c.isPk).map((c) => c.name)).toEqual(
      table.columns.filter((c) => c.isPk).map((c) => c.name)
    );
  }
  await pg.close();
});
