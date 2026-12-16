import { describe, expect, it } from "vitest";
import { toDbError } from "../../src/engine/core";
import { buildModel, explainCreationError, MAX_DSL_BYTES, renderDiagram } from "../../src/model/build";
import { schemaToDsl, schemaToLogicalAst } from "../../src/model/from-schema";
import { nekoModelLink, readModelLink } from "../../src/model/link";
import { closest } from "../../src/model/names";
import { cleanDbTitle } from "../../src/store/session";
import { database, readExample } from "./helpers";

describe("buildModel", () => {
  it("converte modelo conceitual e cria o banco", async () => {
    const model = buildModel(`chenER
titulo "Loja"
entidade Cliente {
  id chave
  nome
  telefones multivalorado
}
entidade Pedido {
  numero chave
}
relacionamento Faz
Cliente -- Faz : (0, N)
Faz -- Pedido : (1, 1)`);
    expect(model.title).toBe("Loja");
    expect(model.notices.join()).toContain("convertido");
    const { pg, schema } = await database(model.ddl);
    expect(schema.tables.map((t) => t.name)).toEqual(expect.arrayContaining(["Cliente", "Pedido"]));
    await pg.close();
  });

  it("aponta a linha do erro", () => {
    expect(() => buildModel("modeloLogico\ntabela A {\n  id: int [pk]\n}\nisto nao existe aqui")).toThrow(/linha 5/);
    expect(() => buildModel("qualquer coisa")).toThrow(/linha 1|começar com/);
  });

  it("recusa vazio, sem tabelas e grande demais", () => {
    expect(() => buildModel("  ")).toThrow(/vazio/);
    expect(() => buildModel("modeloLogico")).toThrow(/nenhuma tabela/);
    expect(() => buildModel("á".repeat(MAX_DSL_BYTES / 2 + 1))).toThrow(/256 KB/);
  });

  it("avisa o dialeto e sempre gera PostgreSQL", () => {
    const model = buildModel("modeloLogico\ndialeto mysql\ntabela A {\n  id: int [pk]\n}");
    expect(model.notices.join()).toContain("MySQL");
    expect(model.ddl).not.toContain("ENGINE");
  });

  it("explica FK cíclica e aceita autorreferência", () => {
    const cyclic = "modeloLogico\ntabela Depto {\n id: int [pk]\n ger: int [fk -> Pessoa.id]\n}\ntabela Pessoa {\n id: int [pk]\n d: int [fk -> Depto.id]\n}";
    expect(() => buildModel(cyclic)).toThrow(/Depto → Pessoa → Depto/);
    expect(() => buildModel("modeloLogico\ntabela P {\n id: int [pk]\n chefe: int [fk -> P.id]\n}")).not.toThrow();
  });

  it("avisa sobre FK sem destino", () => {
    const model = buildModel("modeloLogico\ntabela A {\n id: int [pk]\n outro: int [fk]\n}");
    expect(model.notices.join()).toContain("A.outro");
  });

  it("explica tipo desconhecido", async () => {
    const model = buildModel("modeloLogico\ntabela A {\n id: int [pk]\n cor: matiz\n}");
    const error = await database(model.ddl).catch(toDbError);
    expect(explainCreationError(error as never, model.ast).message).toContain("A.cor");
  });

  it("desenha o diagrama lógico", () => {
    expect(renderDiagram(buildModel(readExample("02-next-marketplace.nkm")).ast)).toContain("item_pedido");
  });
});

describe("readModelLink", () => {
  const dsl = 'modeloLogico\ntitulo "Logística ção ÿ>>>???"';
  const base64 = Buffer.from(dsl).toString("base64");
  it.each([
    ["Base64", base64],
    ["Base64 codificado", encodeURIComponent(base64)],
    ["Base64URL sem =", Buffer.from(dsl).toString("base64url")]
  ])("%s", (_, value) => expect(readModelLink(`#/open?in=${value}`)).toBe(dsl));
  it("gera um link do Neko Model com o mesmo conteúdo", () => {
    const value = /\/neko-model\/#\/convert\?in=([\w-]+)&output=SVG&download=false$/.exec(nekoModelLink(dsl))?.[1];
    expect(readModelLink(`#/open?in=${value}`)).toBe(dsl);
  });
  it("ignora outros endereços", () => {
    expect(readModelLink("")).toBeNull();
    expect(readModelLink("#/outra")).toBeNull();
  });
  it.each(["#/open", "#/open?in=", "#/open?in=abcde", "#/open?in=%%%", "#/open?in=/w=="])("recusa %s", (hash) =>
    expect(() => readModelLink(hash)).toThrow(/danificado/)
  );
});

it("closest encontra plural, acento e troca de letra", () => {
  const options = ["pessoa", "telefone", "email", "funcao"];
  expect(closest("pessoas", options)).toBe("pessoa");
  expect(closest("Função", options)).toBe("funcao");
  expect(closest("telefnoe", options)).toBe("telefone");
  expect(closest("pedido", options)).toBeNull();
});

describe("schemaToLogicalAst", () => {
  it("gera diagrama e DSL reimportável a partir de tabelas, FKs e views criadas no Postgres", async () => {
    const { pg, schema } = await database(`
      CREATE TABLE "Cliente VIP" (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(80) NOT NULL,
        cpf CHAR(11) UNIQUE
      );
      CREATE TABLE pedido (
        id BIGSERIAL PRIMARY KEY,
        cliente_id INT NOT NULL REFERENCES "Cliente VIP" (id),
        atendente_id INT REFERENCES "Cliente VIP" (id)
      );
      CREATE TABLE nota_fiscal (
        pedido_id BIGINT PRIMARY KEY REFERENCES pedido (id),
        valor NUMERIC(10, 2) NOT NULL
      );
      CREATE VIEW vw_resumo AS
        SELECT c.nome, COUNT(p.id) AS pedidos
        FROM "Cliente VIP" c LEFT JOIN pedido p ON p.cliente_id = c.id
        GROUP BY c.nome;
      CREATE MATERIALIZED VIEW mv_totais AS
        SELECT pedido_id, valor FROM nota_fiscal;
    `);
    try {
      const ast = schemaToLogicalAst(schema);
      expect(ast.tables.map((t) => t.id)).toEqual(["Cliente VIP", "pedido", "nota_fiscal"]);
      expect(ast.views?.map((v) => [v.id, v.materialized])).toEqual([
        ["vw_resumo", false],
        ["mv_totais", true]
      ]);
      expect(ast.viewDependencies?.map((d) => [d.from, d.to])).toEqual([
        ["Cliente VIP", "vw_resumo"],
        ["pedido", "vw_resumo"],
        ["nota_fiscal", "mv_totais"]
      ]);
      expect(ast.relations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ from: "Cliente VIP", to: "pedido", fromCard: "1", toCard: "0..N", identifying: false }),
          expect.objectContaining({ from: "Cliente VIP", to: "pedido", fromCard: "0..1", toCard: "0..N", identifying: false }),
          expect.objectContaining({ from: "pedido", to: "nota_fiscal", fromCard: "1", toCard: "0..1", identifying: true })
        ])
      );

      const svg = renderDiagram(ast);
      expect(svg).toContain("Cliente VIP");
      expect(svg).toContain("vw_resumo");

      const dsl = schemaToDsl(schema);
      const rebuilt = buildModel(dsl);
      const named = cleanDbTitle('Loja "da Ana" \\ 2026 – çã');
      expect(named).toBe("Loja 'da Ana' 2026 – çã");
      expect(buildModel(schemaToDsl(schema, named)).title).toBe(named);
      const second = await database(rebuilt.ddl);
      try {
        expect(second.schema.tables.map((t) => [t.name, t.kind])).toEqual(schema.tables.map((t) => [t.name, t.kind]));
      } finally {
        await second.pg.close();
      }
    } finally {
      await pg.close();
    }
  });
});
