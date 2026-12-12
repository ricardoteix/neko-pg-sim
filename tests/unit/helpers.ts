import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { readSchema } from "../../src/engine/core";
import { generateSQL, parseLogicalDSL } from "../../src/model/neko";

export const EXAMPLES = ["01-next-agenda", "02-next-marketplace", "03-next-logistica"] as const;
export const readExample = (file: string) => readFileSync(`exemplos/${file}`, "utf8");
export const ddlOf = (dsl: string) => generateSQL(parseLogicalDSL(dsl), { dialect: "postgresql" });

export async function database(sql = "") {
  const pg = await PGlite.create();
  if (sql) await pg.exec(sql);
  return { pg, schema: await readSchema(pg) };
}
