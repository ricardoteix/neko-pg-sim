import { describe, expect, it } from "vitest";
import { suggestChart } from "../../src/chart/suggest";
import { runSql } from "../../src/engine/core";
import { isValidCnpj, isValidCpf } from "../../src/seed/values";
import { buildModel } from "../../src/model/build";
import { database, ddlOf, EXAMPLES, exampleSql, readExample } from "./helpers";

/** Uma resposta correta para cada pergunta de exemplos/minimundos.md, na ordem. */
const ANSWERS: Record<(typeof EXAMPLES)[number], string[]> = {
  "01-neko-agenda": [
    `SELECT nome FROM pessoa WHERE apelido IS NULL`,
    `SELECT p.nome, t.numero FROM pessoa p JOIN telefone t ON t.id_pessoa = p.id_pessoa WHERE t.tipo = 'celular'`,
    `SELECT p.nome FROM pessoa p LEFT JOIN email e ON e.id_pessoa = p.id_pessoa WHERE e.id_email IS NULL`,
    `SELECT tipo, COUNT(*) AS total FROM telefone GROUP BY tipo`
  ],
  "02-neko-marketplace": [
    `SELECT d.nome, COUNT(c.id_colaborador) FROM departamento d LEFT JOIN colaborador c USING (id_departamento) GROUP BY d.nome`,
    `SELECT c.nome, s.nome FROM colaborador c LEFT JOIN colaborador s ON s.id_colaborador = c.id_supervisor`,
    `SELECT nome FROM produto WHERE id_produto NOT IN (SELECT id_produto FROM item_pedido)`,
    `SELECT c.nome, SUM(i.quantidade * i.preco_unitario) FROM categoria c JOIN produto p USING (id_categoria) JOIN item_pedido i USING (id_produto) JOIN pedido o USING (id_pedido) WHERE o.status <> 'cancelado' GROUP BY c.nome`,
    `SELECT date_trunc('month', o.data_pedido)::date AS mes, SUM(i.quantidade * i.preco_unitario) AS total FROM pedido o JOIN item_pedido i USING (id_pedido) WHERE o.status <> 'cancelado' GROUP BY mes`
  ],
  "03-neko-logistica": [
    `SELECT v.placa, c.nome FROM veiculo v JOIN entregador USING (id_veiculo) JOIN colaborador c USING (id_colaborador) WHERE v.cor <> 'branco' OR NOT v.tem_adesivo`,
    `SELECT id_pacote FROM entrega GROUP BY id_pacote HAVING COUNT(*) > 1`,
    `SELECT * FROM vw_andamento_rota WHERE entregues < qtd_pacotes_prevista`,
    `SELECT o.tipo, c.telefone FROM ocorrencia o JOIN rota r USING (id_rota) JOIN colaborador c ON c.id_colaborador = r.id_entregador WHERE o.resolvida_em IS NULL`,
    `SELECT status, COUNT(*) AS total FROM entrega GROUP BY status`
  ]
};

describe.each(EXAMPLES)("%s", (name) => {
  it("o SQL exportado pelo Neko Model funciona igual, com e sem aspas", async () => {
    const dsl = readExample(`${name}.nkm`);
    expect(buildModel(dsl).ddl).toBe(ddlOf(dsl)); // nenhum nome precisa de aspas
    const { pg, schema } = await database(ddlOf(dsl) + readExample(`${name}.seed.sql`));
    for (const { name: table } of schema.tables) {
      expect(table).toMatch(/^[a-z_]+$/);
      for (const written of [table, `"${table}"`, table.toUpperCase()]) await pg.query(`SELECT * FROM ${written}`);
    }
    await pg.close();
  });

  it("os dados respondem todas as perguntas", async () => {
    const { pg } = await database(exampleSql(name));
    const section = readExample("minimundos.md").split(/^## \d\. /m)[EXAMPLES.indexOf(name) + 1];
    expect(section.split("**Perguntas")[1].match(/^\d+\. /gm)).toHaveLength(ANSWERS[name].length);
    for (const sql of ANSWERS[name]) expect((await pg.query(sql)).rows.length, sql).toBeGreaterThan(0);
    await pg.close();
  });
});

it.each([
  ["01-neko-agenda", "bars", ["bars", "pie"]],
  ["02-neko-marketplace", "line", ["line", "bars"]],
  ["03-neko-logistica", "bars", ["bars", "pie"]]
] as const)("a última pergunta de %s rende gráfico", async (name, kind, kinds) => {
  const { pg, schema } = await database(exampleSql(name));
  const { results } = await runSql(pg, ANSWERS[name].at(-1)!, schema, false);
  const suggestion = suggestChart(results[0], schema);
  expect([suggestion.chart?.kind, suggestion.kinds.map((k) => k.value)]).toEqual([kind, kinds]);
  await pg.close();
});

it("os documentos da Logística são inválidos", () => {
  const sql = readExample("03-neko-logistica.seed.sql");
  const cpfs = [...sql.matchAll(/'(\d{11})', '[a-z.]+@/g)].map((m) => m[1]);
  const cnpjs = [...sql.matchAll(/'(\d{14})'/g)].map((m) => m[1]);
  expect([cpfs.length, cnpjs.length]).toEqual([6, 3]);
  expect(cpfs.filter(isValidCpf)).toEqual([]);
  expect(cnpjs.filter(isValidCnpj)).toEqual([]);
  expect(isValidCpf("52998224725")).toBe(true); // confere o próprio validador
});
