import { describe, expect, it } from "vitest";
import { generateSeed, refreshViews, ROWS } from "../../src/seed/generate";
import { isValidCnpj, isValidCpf } from "../../src/seed/values";
import { database, ddlOf, EXAMPLES, readExample } from "./helpers";

async function seeded(ddl: string) {
  const { pg, schema } = await database(ddl);
  const seed = generateSeed(schema);
  for (const { sql } of seed.tables) await pg.exec(sql); // o próprio Postgres confere as restrições
  const query = async (sql: string) => (await pg.query(sql)).rows as Record<string, any>[];
  return { pg, schema, seed, query };
}

describe.each(EXAMPLES)("%s", (name) => {
  it("preenche todas as tabelas, com pais sem filhos e NULL nas opcionais", async () => {
    const { pg, schema, seed, query } = await seeded(ddlOf(readExample(`${name}.nkm`)));
    expect(seed.skipped).toEqual([]);
    for (const table of schema.tables.filter((t) => t.kind === "table")) {
      const rows = await query(`SELECT * FROM ${table.ident}`);
      expect(rows.length, table.name).toBeGreaterThan(0);
      expect(rows.length).toBeLessThanOrEqual(ROWS);
      for (const column of table.columns.filter((c) => !c.notNull && rows.length >= 5)) {
        const nulls = rows.filter((r) => r[column.name] === null).length;
        expect(nulls, `${table.name}.${column.name}`).toBeGreaterThan(0);
        expect(nulls, `${table.name}.${column.name}`).toBeLessThan(rows.length);
      }
      for (const fk of table.foreignKeys) {
        const on = fk.columns.map((c, i) => `f.${c} = p.${fk.refColumns[i]}`).join(" AND ");
        const alone = await query(
          `SELECT 1 FROM ${fk.refTable} p WHERE NOT EXISTS (SELECT 1 FROM ${table.name} f WHERE ${on})`
        );
        expect(alone.length, fk.name).toBeGreaterThan(0);
      }
    }
    await pg.close();
  });
});

it("repete os dados e ignora mudanças visuais", async () => {
  const dsl = readExample("02-neko-marketplace.nkm");
  const moved = dsl.replace(/\[pos: \d+, \d+\]/g, "[pos: 1, 2, fill: #ffffff]").replace(/^nota .*$|^N1 .*$/gm, "");
  expect(moved).not.toBe(dsl);
  const a = await database(ddlOf(dsl));
  const b = await database(ddlOf(moved));
  expect(generateSeed(a.schema)).toEqual(generateSeed(b.schema));
  expect(generateSeed(a.schema)).toMatchSnapshot(); // só muda se a regra de geração mudar
  await Promise.all([a.pg.close(), b.pg.close()]);
});

it("separa as subclasses da especialização", async () => {
  const { pg, query } = await seeded(ddlOf(readExample("03-neko-logistica.nkm")));
  expect(await query("SELECT * FROM Coordenador JOIN Entregador USING (id_colaborador)")).toEqual([]);
  await pg.close();
});

it("SERIAL continua do próximo número", async () => {
  const { pg, query } = await seeded("CREATE TABLE a (id SERIAL PRIMARY KEY, nome VARCHAR(50) NOT NULL);");
  await pg.exec("INSERT INTO a (nome) VALUES ('nova')");
  expect((await query("SELECT max(id) AS m FROM a"))[0].m).toBe(ROWS + 1);
  await pg.close();
});

it("respeita tamanhos mínimos, únicos, aspas e palavras reservadas", async () => {
  const { pg, query } = await seeded(`
    CREATE TABLE "Order" (id CHAR(2) PRIMARY KEY, "user" VARCHAR(1) UNIQUE NOT NULL, v NUMERIC(3,2) NOT NULL,
      w NUMERIC(2,2) NOT NULL, e VARCHAR(14) UNIQUE NOT NULL, email VARCHAR(20) UNIQUE NOT NULL,
      n SMALLINT UNIQUE NOT NULL, u UUID UNIQUE NOT NULL, j JSONB NOT NULL, b BYTEA NOT NULL,
      t TIME NOT NULL, z TIMESTAMPTZ NOT NULL, r REAL NOT NULL);
    CREATE TABLE no (id INT PRIMARY KEY, pai INT NOT NULL REFERENCES no (id));
    CREATE TABLE ab (a INT, b INT, PRIMARY KEY (a, b));
    CREATE TABLE abc (a INT, b INT, c INT, PRIMARY KEY (a, b, c),
      FOREIGN KEY (a, b) REFERENCES ab (a, b), FOREIGN KEY (c) REFERENCES no (id));`);
  for (const table of ['"Order"', "no", "ab", "abc"]) {
    expect(await query(`SELECT * FROM ${table}`), table).toHaveLength(ROWS);
  }
  await pg.close();
});

it("deixa vazia a tabela que não sabe preencher e as que dependem dela", async () => {
  const { pg, seed } = await seeded(`
    CREATE TABLE lugar (id INT PRIMARY KEY, ponto POINT NOT NULL);
    CREATE TABLE visita (id INT PRIMARY KEY, lugar_id INT NOT NULL REFERENCES lugar (id));
    CREATE TABLE foto (id INT PRIMARY KEY, lugar_id INT REFERENCES lugar (id), onde POINT);
    CREATE TABLE outra (id INT PRIMARY KEY);`);
  expect(seed.skipped.sort()).toEqual(["lugar", "visita"]);
  expect(seed.tables.map((t) => t.table).sort()).toEqual(["foto", "outra"]);
  await pg.close();
});

it("gera contatos e documentos falsos", async () => {
  const { pg, query } = await seeded(
    "CREATE TABLE cliente (id INT PRIMARY KEY, email TEXT NOT NULL, cpf CHAR(11) NOT NULL, cnpj VARCHAR(18) NOT NULL, cpf_num BIGINT NOT NULL)"
  );
  for (const row of await query("SELECT * FROM cliente")) {
    expect(row.email).toMatch(/@exemplo\.com$/);
    expect(isValidCpf(row.cpf)).toBe(false);
    expect(isValidCpf(String(row.cpf_num))).toBe(false);
    expect(isValidCnpj(row.cnpj.replace(/\D/g, ""))).toBe(false);
  }
  await pg.close();
});

it("atualiza views materializadas", async () => {
  const { pg, schema, query } = await seeded(
    "CREATE TABLE a (id INT PRIMARY KEY); CREATE MATERIALIZED VIEW m AS SELECT * FROM a;"
  );
  await pg.exec(refreshViews(schema));
  expect(await query("SELECT * FROM m")).toHaveLength(ROWS);
  await pg.close();
});
