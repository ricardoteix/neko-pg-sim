import { describe, expect, it } from "vitest";
import { findWholeTableWrites, hasCommit, splitStatements, statementAt } from "../../src/sql/tokenizer";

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

describe("statementAt", () => {
  const sql = "SELECT 1;\nSELECT 'a;b'\n  FROM t;\n\n-- comentário\nSELECT 3";
  const at = (marker: string, shift = 0) => statementAt(sql, sql.indexOf(marker) + shift)?.sql;

  it("pega o comando onde está o cursor, mesmo em várias linhas", () => {
    expect(at("SELECT 1", 3)).toBe("SELECT 1");
    expect(at("FROM t", 2)).toBe("SELECT 'a;b'\n  FROM t");
    expect(at("SELECT 3", 8)).toBe("SELECT 3");
  });
  it("logo depois do ; ainda é o mesmo comando", () => {
    expect(at("SELECT 1;", 9)).toBe("SELECT 1");
    expect(at("FROM t;", 7)).toBe("SELECT 'a;b'\n  FROM t");
  });
  it("em linha vazia ou de comentário fica com o comando anterior", () => {
    expect(at("\n\n--", 1)).toBe("SELECT 'a;b'\n  FROM t");
    expect(at("comentário")).toBe("SELECT 'a;b'\n  FROM t");
  });
  it("antes do primeiro comando fica com o primeiro e devolve a posição", () => {
    expect(statementAt("  \n  SELECT 1; SELECT 2", 0)).toEqual({ sql: "SELECT 1", offset: 5 });
  });
  it("sem comandos devolve null", () => {
    expect(statementAt("  -- nada\n", 3)).toBeNull();
  });
});
