import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, expect, it } from "vitest";
import { runSql } from "../../src/engine/core";
import { MAX_ROWS, MAX_TRACKED_ROWS } from "../../src/engine/limits";
import type { SchemaInfo } from "../../src/engine/types";
import { database } from "./helpers";

let pg: PGlite;
let schema: SchemaInfo;
const run = async (sql: string) => {
  const outcome = await runSql(pg, sql, schema, true);
  schema = outcome.schema;
  return outcome;
};

beforeEach(async () => {
  ({ pg, schema } = await database(`
    CREATE TABLE pai (id INT PRIMARY KEY, nome TEXT);
    CREATE TABLE filho (id INT PRIMARY KEY, pai_id INT REFERENCES pai (id) ON DELETE CASCADE);
    INSERT INTO pai VALUES (1, 'a'), (2, NULL), (3, '');
    INSERT INTO filho VALUES (10, 1), (11, 1);`));
});
afterEach(() => pg.close());

it("devolve cada resultado na ordem, com nomes repetidos e NULL", async () => {
  const { results } = await run("UPDATE pai SET nome = 'x' WHERE id = 1; SELECT nome, id AS nome FROM pai ORDER BY id");
  expect(results.map((r) => [r.command, r.count])).toEqual([["UPDATE", 1], ["SELECT", 3]]);
  expect(results[1].fields).toEqual(["nome", "nome"]);
  expect(results[1].rows).toEqual([["x", "1"], [null, "2"], ["", "3"]]);
});

it("mantém o texto original de datas, números e lógicos", async () => {
  const { results } = await run("SELECT DATE '2026-03-15', 1.50::numeric(4,2), true, 12345678901234567890::numeric");
  expect(results[0].rows[0]).toEqual(["2026-03-15", "1.50", "true", "12345678901234567890"]);
});

it("limita as linhas enviadas e informa o total", async () => {
  const { results } = await run("SELECT generate_series(1, 1200)");
  expect([results[0].rows.length, results[0].count]).toEqual([MAX_ROWS, 1200]);
});

it("compara antes e depois, inclusive cascata", async () => {
  const { diffs } = await run("INSERT INTO pai VALUES (4, 'd'); UPDATE pai SET nome = 'b' WHERE id = 2; DELETE FROM pai WHERE id = 1");
  expect(diffs.find((d) => d.table === "pai")).toMatchObject({
    inserted: [["4", "d"]],
    updated: [{ before: ["2", null], after: ["2", "b"] }],
    deleted: [["1", "a"]]
  });
  expect(diffs.find((d) => d.table === "filho")!.deleted).toHaveLength(2);
});

it("não compara tabelas acima do limite", async () => {
  await run(`INSERT INTO pai SELECT g, 'x' FROM generate_series(10, ${MAX_TRACKED_ROWS + 10}) g`);
  const { diffs, results } = await run("UPDATE pai SET nome = 'y' WHERE id = 10");
  expect([diffs, results[0].count]).toEqual([[], 1]);
  expect((await run("DELETE FROM pai WHERE id > 10")).diffs).toEqual([]); // volta a caber, mas não há com o que comparar
});

it("um erro desfaz a execução inteira", async () => {
  const { error, diffs, tx } = await run("INSERT INTO pai VALUES (7, 'x'); INSERT INTO pai VALUES (1, 'y')");
  expect([error?.code, diffs, tx]).toEqual(["23505", [], "I"]);
});

it("informa o estado da transação", async () => {
  expect((await run("BEGIN; INSERT INTO pai VALUES (8, 'x')")).tx).toBe("T");
  expect((await run("SELEC")).tx).toBe("E");
  expect((await run("SELECT 1")).error?.code).toBe("25P02");
  const { tx, error } = await run("ROLLBACK");
  expect([tx, error]).toEqual(["I", null]);
  expect((await run("SELECT * FROM pai WHERE id = 8")).results[0].count).toBe(0);
});

it("atualiza a estrutura depois de CREATE e DROP", async () => {
  expect((await run('CREATE TABLE "Nova Tabela" (id SERIAL PRIMARY KEY)')).schema.tables.at(-1)).toMatchObject({
    name: "Nova Tabela",
    ident: '"Nova Tabela"',
    columns: [{ name: "id", isPk: true, isSerial: true }]
  });
  expect((await run("DROP TABLE filho")).schema.tables.map((t) => t.name)).not.toContain("filho");
});
