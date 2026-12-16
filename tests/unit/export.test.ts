import { describe, expect, it } from "vitest";
import { buildModel } from "../../src/model/build";
import { readModelLink, simulatorLink } from "../../src/model/link";
import { generateSeed } from "../../src/seed/generate";
import { combineScriptsFile, fileName, hasRows, initialSqlFile, splitInitialSql } from "../../src/store/export";
import { cleanDbTitle, loadScripts, nextScriptName, normalizeScriptName, saveScripts, type Session } from "../../src/store/session";
import { POSTGRES_VERSION } from "../../src/ui/about";
import { database, EXAMPLES, readExample } from "./helpers";

const sessionOf = (ddl: string, data: string, withDdl = true): Session => ({
  db: null,
  dsl: "",
  initialSql: [ddl, data].join("\n"),
  ...(withDdl && { ddl }),
  exampleId: null
});

/** Conteúdo de todas as tabelas e views e nomes das restrições. */
async function contents(sql: string) {
  const { pg, schema } = await database(sql);
  const rows: Record<string, unknown[]> = {};
  for (const { name, ident } of schema.tables) rows[name] = (await pg.query(`SELECT t::text FROM ${ident} t ORDER BY 1`)).rows;
  const { rows: constraints } = await pg.query("SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY 1");
  await pg.close();
  return { schema, rows, constraints };
}

const WITH_SERIAL = `modeloLogico
titulo "Ação"
tabela "Cliente VIP" {
  id: serial [pk, not null]
  nome: varchar(50) [not null]
}`;

async function fictitious(dsl: string) {
  const { ddl } = buildModel(dsl);
  const { pg, schema } = await database(ddl);
  await pg.close();
  return { ddl, data: generateSeed(schema).tables.map((t) => t.sql).join("\n") };
}

describe("arquivos para outro PostgreSQL", () => {
  it.each([...EXAMPLES, "fictícios"])("%s: o arquivo único e os separados recriam o banco", async (name) => {
    const { ddl, data } =
      name === "fictícios"
        ? await fictitious(WITH_SERIAL)
        : { ddl: buildModel(readExample(`${name}.nkm`)).ddl, data: readExample(`${name}.seed.sql`) };
    const session = sessionOf(ddl, data);
    const original = await contents(session.initialSql);
    expect(Object.values(original.rows).flat().length).toBeGreaterThan(0);

    const parts = splitInitialSql(session, "")!;
    expect(await contents(initialSqlFile("all", name, session.initialSql))).toEqual(original);
    expect(await contents(initialSqlFile("ddl", name, parts.ddl) + initialSqlFile("data", name, parts.data))).toEqual(original);
  });

  it("avisa no início o que não está incluído", () => {
    const [first, ...rest] = initialSqlFile("data", "Agenda", "SELECT 1;").split("\n");
    expect(first).toBe("-- Modelo: Agenda");
    expect(rest.join("\n")).toMatch(/só os dados iniciais.*\n.*Não inclui as mudanças.*\n.*depois do arquivo de criação/);
  });

  it("o título não escapa do comentário", async () => {
    const file = initialSqlFile("all", "a\n;CREATE TABLE x();\r DROP", "CREATE TABLE t (id INT);");
    expect(Object.keys((await contents(file)).rows)).toEqual(["t"]);
  });
});

describe("trabalhos salvos antes", () => {
  it("separa quando o começo é o mesmo que o modelo gera", () => {
    expect(splitInitialSql(sessionOf("CREATE A;", "INSERT B;", false), "CREATE A;")).toEqual({ ddl: "CREATE A;", data: "INSERT B;" });
  });
  it("desiste quando a criação mudou", () => {
    expect(splitInitialSql(sessionOf("CREATE A;", "INSERT B;", false), "CREATE A2;")).toBeNull();
  });
});

it("reconhece quando não há dados iniciais", () => {
  expect([hasRows(""), hasRows("REFRESH MATERIALIZED VIEW v;"), hasRows("-- x\nINSERT INTO a VALUES (1);")]).toEqual([false, false, true]);
});

it.each([
  ["NExT Logística", "next-logistica"],
  ["  a/b\\c: d?  ", "a-b-c-d"],
  ["日本", "modelo"],
  ["", "modelo"]
])("nome de arquivo de %j", (title, expected) => expect(fileName(title)).toBe(expected));

it("o link do simulador volta ao mesmo modelo", () => {
  const url = simulatorLink("https://exemplo.test/sim/", WITH_SERIAL);
  expect(new URL(url).pathname + new URL(url).search).toBe("/sim/"); // o modelo não vai ao servidor
  expect(readModelLink(new URL(url).hash)).toBe(WITH_SERIAL);
});

it("a versão do PostgreSQL mostrada é a do PGlite", async () => {
  const { pg } = await database();
  const { rows } = await pg.query<{ server_version: string }>("SHOW server_version");
  expect(rows[0].server_version.split(/[. ]/)[0]).toBe(POSTGRES_VERSION);
  await pg.close();
});

describe("abas de script: nomes, migração e exportação", () => {
  it("normaliza nomes .sql sem colidir com abas existentes", () => {
    expect(normalizeScriptName("01-criacao")).toBe("01-criacao.sql");
    expect(normalizeScriptName("  aula/02?.SQL  ")).toBe("aula-02.sql");
    expect(normalizeScriptName("", ["script-1.sql"], "script-1")).toBe("script-1-2.sql");
    expect(normalizeScriptName("Consultas.sql", ["consultas.sql", "consultas-2.sql"])).toBe("Consultas-3.sql");
    expect(nextScriptName(["01-ddl.sql", "script-2.sql"])).toBe("script-3.sql");
  });

  it("migra o editor único antigo para script-1.sql e grava as novas abas", () => {
    const bag = new Map<string, string>([["neko-pg-sim:editor", "SELECT 42;"]]);
    const fakeStorage = {
      getItem: (k: string) => bag.get(k) ?? null,
      setItem: (k: string, v: string) => void bag.set(k, v),
      removeItem: (k: string) => void bag.delete(k)
    };

    const migrated = loadScripts(fakeStorage);
    expect(migrated).toEqual({
      activeId: "s1",
      items: [{ id: "s1", name: "script-1.sql", text: "SELECT 42;" }]
    });

    expect(
      saveScripts(
        {
          activeId: "s2",
          items: [
            { id: "s1", name: "01-tabelas.sql", text: "CREATE TABLE t (id INT);" },
            { id: "s2", name: "02-dados", text: "INSERT INTO t VALUES (1);" }
          ]
        },
        fakeStorage
      )
    ).toBe(true);
    expect(bag.has("neko-pg-sim:editor")).toBe(false);
    expect(loadScripts(fakeStorage)).toEqual({
      activeId: "s2",
      items: [
        { id: "s1", name: "01-tabelas.sql", text: "CREATE TABLE t (id INT);" },
        { id: "s2", name: "02-dados.sql", text: "INSERT INTO t VALUES (1);" }
      ]
    });
  });

  it("reúne vários scripts em um único arquivo executável sem deixar título escapar do comentário", async () => {
    const combined = combineScriptsFile("Meu\n;DROP TABLE t;--", [
      { name: "01-criacao.sql", text: "CREATE TABLE t (id INT PRIMARY KEY);" },
      { name: "02-carga.sql", text: "INSERT INTO t VALUES (7);" }
    ]);
    const result = await contents(combined);
    expect(Object.keys(result.rows)).toEqual(["t"]);
    expect(result.rows.t).toHaveLength(1);
  });
});

describe("cleanDbTitle", () => {
  it("junta espaços, tira quebras de linha e limita o tamanho", () => {
    expect(cleanDbTitle("  Minha   loja\n de\tteste ")).toBe("Minha loja de teste");
    expect(cleanDbTitle("x".repeat(80))).toHaveLength(60);
  });
  it("vazio, ausente ou inválido vira o nome padrão", () => {
    expect(cleanDbTitle("   ")).toBe("Banco vazio");
    expect(cleanDbTitle(undefined)).toBe("Banco vazio");
    expect(cleanDbTitle(42)).toBe("Banco vazio");
  });
});
