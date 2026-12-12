import { expect, it } from "vitest";
import { buildModel } from "../../src/model/build";
import { parseLogicalDSL } from "../../src/model/neko";
import { database, EXAMPLES, exampleSql, readExample } from "./helpers";

it.each(EXAMPLES)("%s: o banco tem exatamente os nomes do modelo", async (name) => {
  const ast = parseLogicalDSL(readExample(`${name}.nkm`));
  const { pg, schema } = await database(exampleSql(name));
  const expected = [...ast.tables, ...(ast.views ?? [])].map((t) => [t.id, t.columns.map((c) => c.name)]);
  const actual = schema.tables.map((t) => [t.name, t.columns.map((c) => c.name)]);
  expect(actual.sort()).toEqual(expected.sort());
  await pg.close();
});

it("preserva maiúsculas em colunas, chaves e views sem confundir nomes com tipos e funções", async () => {
  const model = buildModel(`modeloLogico
tabela Cliente {
  Id: int [pk]
  Text: text [unique]
  Date: date
  Count: int
  KEY: int
}
tabela ItemPedido {
  IdCliente: int [pk, fk -> Cliente.id]
  Num: int [pk]
  NomeLivre: varchar(20) [not null]
}
visao Resumo {
  Id: int
  Total: int
  as: "select c.id, COUNT(*) AS total, MAX(c.Date)::date AS Dia FROM cliente c JOIN ITEMPEDIDO i ON i.IdCliente = c.Id WHERE c.Text <> 'Cliente' GROUP BY c.id"
}
visao Automatica {
  NomeLivre: varchar(20)
}
Cliente ..> Resumo
ItemPedido ..> Resumo
ItemPedido ..> Automatica`);
  const { pg, schema } = await database(model.ddl);
  const columns = Object.fromEntries(schema.tables.map((t) => [t.name, t.columns.map((c) => c.name)]));
  expect(columns).toEqual({
    Cliente: ["Id", "Text", "Date", "Count", "KEY"],
    ItemPedido: ["IdCliente", "Num", "NomeLivre"],
    Resumo: ["Id", "Total", "dia"],
    Automatica: ["NomeLivre"]
  });
  expect(schema.tables.find((t) => t.name === "ItemPedido")!.foreignKeys[0].refTable).toBe("Cliente");
  expect(model.ddl).toContain("'Cliente'"); // textos não mudam
  await pg.close();
});
