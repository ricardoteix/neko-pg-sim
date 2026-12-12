import { describe, expect, it } from "vitest";
import { toDbError } from "../../src/engine/core";
import { buildModel, explainCreationError, MAX_DSL_BYTES, renderDiagram } from "../../src/model/build";
import { nekoModelLink, readModelLink } from "../../src/model/link";
import { closest } from "../../src/model/names";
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
