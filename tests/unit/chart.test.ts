import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { suggestChart, type Choice } from "../../src/chart/suggest";
import { runSql } from "../../src/engine/core";
import type { SchemaInfo } from "../../src/engine/types";
import { database } from "./helpers";

let pg: PGlite;
let schema: SchemaInfo;
const run = async (sql: string) => {
  const { results, error } = await runSql(pg, sql, schema, false);
  expect(error).toBeNull();
  return results[0];
};
const suggest = async (sql: string, choice?: Choice) => suggestChart(await run(sql), schema, choice);
/** Uma tabela com os valores dados, sem precisar criá-la no banco. */
const table = (columns: string, ...rows: string[]) => `SELECT * FROM (VALUES ${rows.map((r) => `(${r})`).join(", ")}) t (${columns})`;
const kindsOf = (s: { kinds: { value: string }[] }) => s.kinds.map((k) => k.value);

beforeAll(async () => {
  ({ pg, schema } = await database(`CREATE TABLE rota (id_rota INT PRIMARY KEY, regiao TEXT)`));
});
afterAll(() => pg.close());

it("o resultado traz o tipo de cada coluna, mesmo com nomes iguais", async () => {
  const { fields, types } = await run("SELECT 1 AS a, 1.5 AS a, DATE '2026-01-01' AS d, 'x'::text AS t, true AS b");
  expect([fields, types]).toEqual([["a", "a", "d", "t", "b"], [23, 1700, 1082, 25, 16]]);
});

describe("papel das colunas", () => {
  it("texto só com dígitos não é medida", async () => {
    const s = await suggest(table("cpf, total", "'11122233344', 2", "'55566677788', 3"));
    expect(s.measures.map((m) => m.text)).toEqual(["total"]);
    expect(s.chart?.label).toBe("cpf");
  });

  it("identificador é rótulo, nunca medida", async () => {
    const s = await suggest(table("id_rota, previstos, entregues", "1, 3, 2", "2, 2, 1"));
    expect(s.chart).toMatchObject({ kind: "bars", label: "id_rota", labels: ["1", "2"] });
    expect(s.measures.some((m) => m.text === "id_rota")).toBe(false);
  });

  it("ano é rótulo, mas anos de casa é medida", async () => {
    expect((await suggest(table("ano_conclusao, total", "2020, 1", "2021, 4"))).chart).toMatchObject({ label: "ano_conclusao", series: [{ name: "total" }] });
    expect((await suggest(table("nome, anos_de_casa", "'Ana', 1", "'Bia', 4"))).chart?.series[0].name).toBe("anos_de_casa");
  });
});

describe("sugestão", () => {
  it("um único número", async () => {
    const s = await suggest("SELECT COUNT(*) FROM rota");
    expect(s.chart).toMatchObject({ kind: "number", series: [{ texts: ["0"] }] });
  });

  it("categorias viram barras, na ordem das linhas", async () => {
    const s = await suggest(`${table("nome, total", "'Vendas', 3", "'Marketing', 0", "'TI', 5")} ORDER BY total DESC`);
    expect(s.chart).toMatchObject({ kind: "bars", labels: ["TI", "Vendas", "Marketing"], series: [{ values: [5, 3, 0] }] });
    expect(s.text).toContain("“nome”");
  });

  it("datas viram linha, em ordem", async () => {
    const s = await suggest(table("dia_venda, total", "DATE '2026-03-10', 2", "DATE '2026-03-01', 7"));
    expect(s.chart).toMatchObject({ kind: "line", labels: ["2026-03-01", "2026-03-10"], series: [{ values: [7, 2] }] });
    expect(s.chart!.times[1] - s.chart!.times[0]).toBe(9 * 86_400_000);
    expect(kindsOf(s)).toEqual(["line", "bars"]); // data não vira pizza
  });

  it("lê datas com hora e fuso", async () => {
    const s = await suggest(table("quando, n", "TIMESTAMP '2026-03-01 10:00:00.5', 1", "TIMESTAMP '2026-03-01 11:00:00', 2"));
    expect(s.chart).toMatchObject({ kind: "line", times: [Date.UTC(2026, 2, 1, 10, 0, 0, 500), Date.UTC(2026, 2, 1, 11)] });
    const tz = await suggest(table("quando, n", "TIMESTAMPTZ '2026-03-01 10:00:00-03', 1", "TIMESTAMPTZ '2026-03-01 14:00:00+00', 2"));
    expect(tz.chart?.times).toEqual([Date.UTC(2026, 2, 1, 13), Date.UTC(2026, 2, 1, 14)]);
  });

  it("com nomes repetidos, usa o identificador", async () => {
    const s = await suggest(table("id_rota, nome, total", "1, 'Ana', 2", "2, 'Ana', 3"));
    expect(s.chart?.label).toBe("id_rota");
  });
});

describe("falta de gráfico", () => {
  it.each([
    ["sem medida", table("nome, id_rota", "'a', 1", "'b', 2"), /não tem uma quantidade/, /COUNT\(\*\).*GROUP BY/],
    ["sem rótulo", table("preco, peso", "1.5, 20000.5", "2.5, 3"), /nada diz a que/, /identifique cada linha/],
    ["rótulo repetido", table("nome, total", "'Vendas', 1", "'TI', 1", "'Vendas', 2"), /“Vendas” aparece em mais de uma linha/, /GROUP BY/],
    ["resultado cortado", "SELECT 'x' || g AS nome, g AS total FROM generate_series(1, 501) g", /501 linhas, mas só 500/, /GROUP BY/],
    ["barras demais", "SELECT 'x' || g AS nome, g AS total FROM generate_series(1, 31) g", /31 barras/, /LIMIT 10/],
    ["sem valores", table("nome, total", "'a', NULL::int", "'b', NULL"), /são nulos/, /WHERE/]
  ])("%s", async (_, sql, text, tip) => {
    const s = await suggest(sql);
    expect(s.chart).toBeNull();
    expect(s.text).toMatch(text);
    expect(s.tip).toMatch(tip);
  });

  it("30 barras ainda cabem", async () => {
    expect((await suggest("SELECT 'x' || g AS nome, g AS total FROM generate_series(1, 30) g")).chart?.labels).toHaveLength(30);
  });
});

describe("ajustes", () => {
  const products = table("nome, tipo, preco, estoque", "'a', 'x', 10.5, 3", "'b', 'x', 20.0, 8");

  it("troca a medida", async () => {
    const s = await suggest(products);
    expect([s.chart?.series[0].name, s.measures.map((m) => m.text)]).toEqual(["preco", ["preco", "estoque"]]);
    expect((await suggest(products, { measure: "3" })).chart?.series).toMatchObject([{ name: "estoque", texts: ["3", "8"] }]);
  });

  it("rótulo repetido escolhido explica e mantém as opções", async () => {
    const s = await suggest(products, { label: "1" });
    expect([s.chart, s.labels.length, s.chosen.label]).toEqual([null, 2, "1"]);
  });

  it("escolha que não serve mais volta à sugestão", async () => {
    expect((await suggest(products, { kind: "line", measure: "9" })).chart?.kind).toBe("bars");
  });

  it("distingue medidas com o mesmo nome", async () => {
    const sql = "SELECT nome, SUM(a), SUM(b) FROM (VALUES ('x', 1, 500), ('y', 2, 600)) t (nome, a, b) GROUP BY nome ORDER BY nome";
    const s = await suggest(sql);
    expect(s.measures.map((m) => m.text)).toEqual(["sum (coluna 2)", "sum (coluna 3)"]);
    expect((await suggest(sql, { measure: "2" })).chart?.series[0].texts).toEqual(["500", "600"]);
  });
});

describe("comparar medidas", () => {
  it.each([
    ["inteiras e próximas", table("nome, a, b", "'x', 3, 2", "'y', 2, 1"), 2],
    ["bigint com int", "SELECT nome, MAX(a) AS a, COUNT(*) AS n FROM (VALUES ('x', 3), ('y', 2)) t (nome, a) GROUP BY nome", 2],
    ["escalas distantes", table("nome, a, b", "'x', 3, 31", "'y', 2, 1"), 1],
    ["inteira com decimal", table("nome, a, b", "'x', 3, 2.5", "'y', 2, 1.5"), 1],
    ["uma só com zeros", table("nome, a, b", "'x', 300, 0", "'y', 200, 0"), 2],
    ["quatro medidas", table("nome, a, b, c, d", "'x', 1, 1, 1, 1", "'y', 1, 1, 1, 1"), 1]
  ])("%s", async (_, sql, series) => {
    const s = await suggest(sql);
    expect(s.chart?.series).toHaveLength(series);
    expect(s.measures.some((m) => m.value === "compare")).toBe(series > 1);
  });
});

describe("pizza", () => {
  const slices = (...values: (number | string)[]) => table("nome, total", ...values.map((v, i) => `'n${i}', ${v}`));
  it.each([
    ["três partes", [3, 2, 2], true],
    ["seis partes", [1, 2, 3, 4, 5, 6], true],
    ["sete partes", [1, 2, 3, 4, 5, 6, 7], false],
    ["parte negativa", [3, -1, 2], false],
    ["uma parte só maior que zero", [3, 0], false]
  ])("%s", async (_, values, offered) => {
    const s = await suggest(slices(...values));
    expect(s.chart?.kind).toBe("bars"); // nunca é a primeira sugestão
    expect(kindsOf(s).includes("pie")).toBe(offered);
  });

  it("informa o total com as casas das partes", async () => {
    const s = await suggest(slices("0.10", "0.20"), { kind: "pie" });
    expect(s.chart).toMatchObject({ kind: "pie", total: "0.30" });
    expect(s.text).toContain("0.30");
  });
});

describe("fidelidade", () => {
  it("NULL na medida fica de fora com aviso; zero fica", async () => {
    const s = await suggest(table("nome, idade", "'Ana', 28", "'Elisa', NULL", "'Bebê', 0"));
    expect(s.chart).toMatchObject({ labels: ["Ana", "Bebê"], series: [{ texts: ["28", "0"] }] });
    expect(s.notes[0]).toMatch(/^1 linha tem .*NULL/);
  });

  it("NULL no rótulo vira um grupo com nome NULL", async () => {
    const s = await suggest(table("cidade, total", "'Recife', 2", "NULL, 1"));
    expect([s.chart?.labels, s.notes]).toEqual([["Recife", "NULL"], []]);
  });

  it("na linha, sem data fica de fora e sem valor vira falha", async () => {
    const s = await suggest(table("quando, n", "DATE '2026-01-01', 1", "NULL, 5", "DATE '2026-01-02', NULL", "DATE '2026-01-03', 3"));
    expect(s.chart).toMatchObject({ kind: "line", series: [{ values: [1, null, 3] }] });
    expect(s.notes[0]).toMatch(/^2 linhas têm/);
  });

  it("NaN e Infinity não viram desenho", async () => {
    const s = await suggest(table("nome, n", "'a', 1::float8", "'b', 'NaN'", "'c', 'Infinity'"));
    expect(s.chart?.labels).toEqual(["a"]);
  });

  it("mantém o texto do banco", async () => {
    expect((await suggest(table("nome, n", "'a', 1343.50", "'b', 89.50"))).chart?.series[0].texts).toEqual(["1343.50", "89.50"]);
  });
});

it("sugere AS só quando a medida não tem nome", async () => {
  const sql = (as: string) => `SELECT nome, COUNT(*) ${as} FROM (VALUES ('a'), ('b')) t (nome) GROUP BY nome`;
  expect((await suggest(sql(""))).notes[0]).toContain("`AS`");
  expect((await suggest(sql("AS total"))).notes).toEqual([]);
});
