import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runSql } from "../../src/engine/core";
import type { SchemaInfo } from "../../src/engine/types";
import { explainError } from "../../src/errors/translate";
import { buildModel } from "../../src/model/build";
import { database, readExample } from "./helpers";

const model = buildModel(readExample("01-next-agenda.nkm"));
let pg: PGlite;
let schema: SchemaInfo;

beforeAll(async () => {
  ({ pg, schema } = await database(model.ddl + readExample("01-next-agenda.seed.sql")));
});
afterAll(() => pg.close());

/** Executa no Postgres de verdade e explica o erro que ele devolver. */
async function explain(sql: string) {
  const { error } = await runSql(pg, sql, schema, false);
  expect(error, sql).not.toBeNull();
  const result = explainError(error!, { sql, schema, names: model.names });
  return { ...result, all: `${result.title}\n${result.text}\n${result.tip}`, marked: result.range && sql.slice(result.range.from, result.range.to) };
}

describe("explica erros reais do PostgreSQL", () => {
  it.each<[string, string, string[], string | null]>([
    ["sintaxe", "SELEC * FROM Pessoa", ["SELEC", "SELECT"], "SELEC"],
    ["sintaxe no meio", "SELECT * FORM Pessoa", ["FROM"], "FORM"],
    ["comando incompleto", "SELECT * FROM Pessoa WHERE", ["incompleto"], null],
    ["aspas abertas", "SELECT * FROM Pessoa WHERE nome = 'Ana", ["aspas"], "'Ana"],
    ["valores demais", "INSERT INTO Email (id_email) VALUES (90, 1)", ["mais valores do que colunas"], "1"],
    ["tabela no plural", "SELECT * FROM Pessoas", ["Pessoas", "Você quis dizer Pessoa?"], "Pessoas"],
    ["aspas duplas em tabela", 'SELECT * FROM "Pessoa"', ["se chama pessoa no banco", 'só Pessoa. Com aspas, seria "pessoa".'], '"Pessoa"'],
    ["aspas simples em tabela", "SELECT * FROM 'Pessoa';", ["aspas simples", "assim: Pessoa."], "'Pessoa'"],
    ["aspas simples em tabela no plural", "SELECT * FROM 'pessoas'", ["aspas simples", "assim: Pessoa."], "'pessoas'"],
    ["aspas simples em tabela desconhecida", "SELECT * FROM 'Xyzwk'", ["sem as aspas simples"], "'Xyzwk'"],
    ["aspas simples no SET", "UPDATE Pessoa SET 'nome' = 'x' WHERE id_pessoa = 1", ["nome da coluna", "assim: nome."], "'nome'"],
    ["aspas simples nas colunas", "INSERT INTO Pessoa (id_pessoa, 'nome') VALUES (90, 'x')", ["nome da coluna", "assim: nome."], "'nome'"],
    ["falta vírgula antes de texto", "INSERT INTO Pessoa (id_pessoa, nome) VALUES (90 'Ana')", ["vírgula"], "'Ana'"],
    ["tabela desconhecida", "SELECT * FROM Pedido", ["Pessoa, Email, Telefone"], "Pedido"],
    ["fora do FROM", "SELECT Email.endereco FROM Pessoa", ["Email", "JOIN"], "Email.endereco"],
    ["coluna errada", "SELECT nme FROM Pessoa", ["nme", "nome"], "nme"],
    ["coluna com apelido", "SELECT p.nme FROM Pessoa p", ["nme", "nome"], "p.nme"],
    ["coluna no INSERT", "INSERT INTO Pessoa (id_pesoa, nome) VALUES (90, 'x')", ["id_pesoa", "id_pessoa"], "id_pesoa"],
    ["aspas duplas em texto", 'SELECT * FROM Pessoa WHERE nome = "Ana"', ["aspas simples", "'Ana'"], '"Ana"'],
    ["aspas duplas em coluna", 'SELECT "Nome" FROM Pessoa', ["se chama nome no banco", "Tire as aspas e escreva só nome."], '"Nome"'],
    ["coluna ambígua", "SELECT id_pessoa FROM Pessoa JOIN Email ON true", ["mais de uma tabela"], "id_pessoa"],
    ["PK repetida", "INSERT INTO Pessoa (id_pessoa, nome) VALUES (1, 'x')", ["id_pessoa = 1", "chave primária de Pessoa"], null],
    ["filho sem pai", "INSERT INTO Telefone VALUES (90, 99, '1', 'casa')", ["Telefone", "id_pessoa", "99", "Pessoa primeiro"], null],
    ["pai com filhos", "DELETE FROM Pessoa WHERE id_pessoa = 4", ["Há linhas em Telefone", "Pessoa com id_pessoa = 4"], null],
    ["obrigatório", "INSERT INTO Pessoa (id_pessoa, nome) VALUES (90, NULL)", ["nome é obrigatóri", "Pessoa"], null],
    ["texto longo", `UPDATE Telefone SET tipo = '${"x".repeat(30)}' WHERE id_telefone = 1`, ["20 caracteres"], null],
    ["número inválido", "INSERT INTO Pessoa (id_pessoa, nome) VALUES ('dez', 'x')", ["'dez'", "número inteiro"], "'dez'"],
    ["data inválida", "UPDATE Pessoa SET data_nascimento = 'ontem cedo' WHERE id_pessoa = 1", ["uma data", "'2026-03-15'"], "'ontem cedo'"],
    ["data impossível", "UPDATE Pessoa SET data_nascimento = '2026-02-31' WHERE id_pessoa = 1", ["data"], "'2026-02-31'"],
    ["tipo da coluna", "UPDATE Pessoa SET data_nascimento = 10 WHERE id_pessoa = 1", ["data_nascimento guarda data", "número inteiro"], "10"],
    ["tipos na comparação", "SELECT * FROM Pessoa WHERE nome = 10", ["texto", "número inteiro"], "="],
    ["função", "SELECT soma(1)", ["soma"], "soma"],
    ["GROUP BY", "SELECT tipo, numero FROM Telefone GROUP BY tipo", ["numero precisa estar no GROUP BY"], "numero"],
    ["agregação no WHERE", "SELECT tipo FROM Telefone WHERE COUNT(*) > 1", ["HAVING"], "COUNT"],
    ["número grande", "SELECT 99999999999::int", ["não cabe"], null],
    ["tabela repetida", "CREATE TABLE Pessoa (id int)", ["Pessoa já existe"], null],
    ["DROP com dependentes", "DROP TABLE Pessoa", ["dependem de Pessoa"], null]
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
    expect((await explain("SELECT '🐱 ação', nme FROM Pessoa")).marked).toBe("nme");
  });
});

it("pede aspas duplas quando o nome da tabela exige", async () => {
  const accented = buildModel("modeloLogico\ntabela Ação {\n  id: int [pk]\n}");
  const { pg: db, schema: tables } = await database(accented.ddl);
  const explainIn = async (sql: string) =>
    explainError((await runSql(db, sql, tables, false)).error!, { sql, schema: tables, names: accented.names });
  expect((await explainIn("SELECT * FROM Ação")).tip).toBe('Escreva o nome assim: "Ação".');
  expect((await explainIn('SELECT * FROM "ação"')).tip).toBe('Escreva "Ação".');
  await db.close();
});
