import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runSql } from "../../src/engine/core";
import type { SchemaInfo } from "../../src/engine/types";
import { explainError } from "../../src/errors/translate";
import { buildModel } from "../../src/model/build";
import { database, exampleSql } from "./helpers";

let pg: PGlite;
let schema: SchemaInfo;

beforeAll(async () => {
  ({ pg, schema } = await database(exampleSql("01-neko-agenda")));
});
afterAll(() => pg.close());

/** Executa no Postgres de verdade e explica o erro que ele devolver. */
async function explain(sql: string) {
  const { error } = await runSql(pg, sql, schema, false);
  expect(error, sql).not.toBeNull();
  const result = explainError(error!, { sql, schema });
  return { ...result, all: `${result.title}\n${result.text}\n${result.tip}`, marked: result.range && sql.slice(result.range.from, result.range.to) };
}

describe("explica erros reais do PostgreSQL", () => {
  it.each<[string, string, string[], string | null]>([
    ["sintaxe", `SELEC * FROM pessoa`, ["SELEC", "SELECT"], "SELEC"],
    ["sintaxe no meio", `SELECT * FORM pessoa`, ["FROM"], "FORM"],
    ["comando incompleto", `SELECT * FROM pessoa WHERE`, ["incompleto"], null],
    ["aspas abertas", `SELECT * FROM pessoa WHERE nome = 'Ana`, ["aspas"], "'Ana"],
    ["valores demais", `INSERT INTO email (id_email) VALUES (90, 1)`, ["mais valores do que colunas"], "1"],
    ["tabela no plural", "SELECT * FROM Pessoas", ["Pessoas", 'Você quis dizer pessoa?'], "Pessoas"],
    ["maiúscula entre aspas", 'SELECT * FROM "Pessoa"', ["se chama pessoa", "Escreva pessoa."], '"Pessoa"'],
    ["aspas simples em tabela", "SELECT * FROM 'pessoa';", ["aspas simples", 'assim: pessoa.'], "'pessoa'"],
    ["aspas simples em tabela no plural", "SELECT * FROM 'pessoas'", ["aspas simples", 'assim: pessoa.'], "'pessoas'"],
    ["aspas simples em tabela desconhecida", "SELECT * FROM 'Xyzwk'", ["sem as aspas simples"], "'Xyzwk'"],
    ["aspas simples no SET", `UPDATE pessoa SET 'nome' = 'x' WHERE id_pessoa = 1`, ["nome da coluna", "assim: nome."], "'nome'"],
    ["aspas simples nas colunas", `INSERT INTO pessoa (id_pessoa, 'nome') VALUES (90, 'x')`, ["nome da coluna", "assim: nome."], "'nome'"],
    ["falta vírgula antes de texto", `INSERT INTO pessoa (id_pessoa, nome) VALUES (90 'Ana')`, ["vírgula"], "'Ana'"],
    ["tabela desconhecida", `SELECT * FROM pedido`, ['pessoa, email, telefone'], 'pedido'],
    ["fora do FROM", `SELECT email.endereco FROM pessoa`, ["email", "JOIN"], 'email.endereco'],
    ["coluna errada", `SELECT nme FROM pessoa`, ["nme", "nome"], "nme"],
    ["coluna com apelido", `SELECT p.nme FROM pessoa p`, ["nme", "nome"], "p.nme"],
    ["coluna no INSERT", `INSERT INTO pessoa (id_pesoa, nome) VALUES (90, 'x')`, ["id_pesoa", "id_pessoa"], "id_pesoa"],
    ["aspas duplas em texto", `SELECT * FROM pessoa WHERE nome = "Ana"`, ["aspas simples", "'Ana'"], '"Ana"'],
    ["aspas duplas em coluna", `SELECT "Nome" FROM pessoa`, ["se chama nome", "Escreva nome."], '"Nome"'],
    ["coluna ambígua", `SELECT id_pessoa FROM pessoa JOIN email ON true`, ["mais de uma tabela"], "id_pessoa"],
    ["PK repetida", `INSERT INTO pessoa (id_pessoa, nome) VALUES (1, 'x')`, ["id_pessoa = 1", "chave primária de pessoa"], null],
    ["filho sem pai", `INSERT INTO telefone VALUES (90, 99, '1', 'casa')`, ["telefone", "id_pessoa", "99", "pessoa primeiro"], null],
    ["pai com filhos", `DELETE FROM pessoa WHERE id_pessoa = 4`, ["Há linhas em telefone", "pessoa com id_pessoa = 4"], null],
    ["obrigatório", `INSERT INTO pessoa (id_pessoa, nome) VALUES (90, NULL)`, ["nome é obrigatóri", "pessoa"], null],
    ["texto longo", `UPDATE telefone SET tipo = '${"x".repeat(30)}' WHERE id_telefone = 1`, ["20 caracteres"], null],
    ["número inválido", `INSERT INTO pessoa (id_pessoa, nome) VALUES ('dez', 'x')`, ["'dez'", "número inteiro"], "'dez'"],
    ["data inválida", `UPDATE pessoa SET data_nascimento = 'ontem cedo' WHERE id_pessoa = 1`, ["uma data", "'2026-03-15'"], "'ontem cedo'"],
    ["data impossível", `UPDATE pessoa SET data_nascimento = '2026-02-31' WHERE id_pessoa = 1`, ["data"], "'2026-02-31'"],
    ["tipo da coluna", `UPDATE pessoa SET data_nascimento = 10 WHERE id_pessoa = 1`, ["data_nascimento guarda data", "número inteiro"], "10"],
    ["tipos na comparação", `SELECT * FROM pessoa WHERE nome = 10`, ["texto", "número inteiro"], "="],
    ["função", "SELECT soma(1)", ["soma"], "soma"],
    ["GROUP BY", `SELECT tipo, numero FROM telefone GROUP BY tipo`, ["numero precisa estar no GROUP BY"], "numero"],
    ["agregação no WHERE", `SELECT tipo FROM telefone WHERE COUNT(*) > 1`, ["HAVING", "2º passo"], "COUNT"],
    [
      "apelido do SELECT no WHERE",
      `SELECT nome, id_pessoa + 10 AS codigo FROM pessoa WHERE codigo > 12`,
      ["O apelido codigo ainda não existe no WHERE", "2º passo", "5º passo", "id_pessoa + 10", "ORDER BY"],
      "codigo"
    ],
    [
      "apelido do SELECT no HAVING",
      `SELECT tipo, COUNT(*) AS total FROM telefone GROUP BY tipo HAVING total > 1`,
      ["O apelido total ainda não existe no HAVING", "4º passo", "5º passo", "COUNT(*)"],
      "total"
    ],
    ["número grande", "SELECT 99999999999::int", ["não cabe"], null],
    ["tabela repetida", `CREATE TABLE pessoa (id int)`, ["pessoa já existe"], null],
    ["DROP com dependentes", `DROP TABLE pessoa`, ["dependem de pessoa"], null]
  ])("%s", async (_, sql, expected, marked) => {
    const result = await explain(sql);
    expect(result.known).toBe(true);
    for (const text of expected) expect(result.all).toContain(text);
    if (marked !== null) expect(result.marked).toBe(marked);
  });

  it("transação com erro", async () => {
    await runSql(pg, "BEGIN", schema, false);
    await runSql(pg, "SELEC", schema, false);
    expect((await explain("SELECT 1")).all).toContain("ROLLBACK");
    await runSql(pg, "ROLLBACK", schema, false);
  });

  it("erro sem tradução mantém uma explicação genérica", async () => {
    const result = await explain("SELECT 1 / 0");
    expect(result.known).toBe(false);
    expect(result.title).not.toBe("");
  });

  it("posiciona o destaque depois de acentos e emojis", async () => {
    expect((await explain("SELECT '🐱 ação', nme FROM \"pessoa\"")).marked).toBe("nme");
  });
});

it("pede aspas duplas quando o nome da tabela exige", async () => {
  const accented = buildModel("modeloLogico\ntabela Ação {\n  id: int [pk]\n}");
  const { pg: db, schema: tables } = await database(accented.ddl);
  const explainIn = async (sql: string) =>
    explainError((await runSql(db, sql, tables, false)).error!, { sql, schema: tables });
  expect((await explainIn("SELECT * FROM Ação")).tip).toBe('Escreva com aspas duplas: "Ação".');
  expect((await explainIn('SELECT * FROM "ação"')).tip).toBe('Escreva "Ação".');
  expect((await explainIn('SELECT Ação.id FROM "Ação"')).title).toBe("Faltam as aspas duplas em Ação");
  await db.close();
});
