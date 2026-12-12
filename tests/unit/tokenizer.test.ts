import { describe, expect, it } from "vitest";
import { findWholeTableWrites, hasCommit, splitStatements } from "../../src/sql/tokenizer";

describe("splitStatements", () => {
  it("ignora ; em textos, comentários e $$", () => {
    const sql = `SELECT 'a;b' AS x; -- fim; \n/* ; /* ; */ ; */ SELECT "c;d";\nDO $$ BEGIN; END $$; SELECT $x$;$x$`;
    expect(splitStatements(sql).map((s) => s.text)).toEqual([
      "SELECT 'a;b' AS x",
      'SELECT "c;d"',
      "DO $$ BEGIN; END $$",
      "SELECT $x$;$x$"
    ]);
  });
  it("trata aspas repetidas e E''", () => {
    expect(splitStatements(`SELECT 'it''s;'; SELECT E'a\\';b'; SELECT 1`)).toHaveLength(3);
  });
  it("não devolve nada para vazio ou só comentário", () => {
    expect(splitStatements(" -- nada\n /* aqui */ ; ")).toEqual([]);
  });
  it("tolera texto aberto", () => {
    expect(splitStatements("SELECT 'sem fim; ")).toHaveLength(1);
  });
});

describe("findWholeTableWrites", () => {
  it.each([
    ["DELETE FROM Cliente", [{ operation: "DELETE", table: "Cliente" }]],
    ["update Cliente set nome = 'x'", [{ operation: "UPDATE", table: "Cliente" }]],
    ["DELETE FROM Cliente -- WHERE id = 1", [{ operation: "DELETE", table: "Cliente" }]],
    ["UPDATE c SET nome = ' WHERE '", [{ operation: "UPDATE", table: "c" }]],
    ["UPDATE c SET n = (SELECT 1 FROM d WHERE x = 1)", [{ operation: "UPDATE", table: "c" }]],
    ["WITH d AS (DELETE FROM a RETURNING *) SELECT * FROM d WHERE 1=1", [{ operation: "DELETE", table: "a" }]],
    ["WITH x AS (SELECT 1) DELETE FROM a", [{ operation: "DELETE", table: "a" }]],
    ['DELETE FROM public."Order"', [{ operation: "DELETE", table: 'public."Order"' }]],
    ["DELETE FROM Cliente WHERE id = 1", []],
    ["UPDATE c SET n = 1 WHERE id IN (SELECT 1)", []],
    ["SELECT * FROM c FOR UPDATE", []],
    ["INSERT INTO c VALUES (1) ON CONFLICT (id) DO UPDATE SET n = 1", []],
    ["CREATE TABLE f (a int REFERENCES c ON DELETE CASCADE)", []]
  ])("%s", (sql, expected) => expect(findWholeTableWrites(sql)).toEqual(expected));
});

it("hasCommit reconhece COMMIT só como comando", () => {
  expect(hasCommit("INSERT INTO a VALUES (1); COMMIT; SELECT 1")).toBe(true);
  expect(hasCommit("SELECT 'COMMIT' -- COMMIT")).toBe(false);
});
