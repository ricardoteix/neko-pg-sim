import { CompletionContext } from "@codemirror/autocomplete";
import { PostgreSQL } from "@codemirror/lang-sql";
import { EditorState } from "@codemirror/state";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import type { SchemaInfo } from "../../src/engine/types";
import { buildModel } from "../../src/model/build";
import { schemaCompletions } from "../../src/ui/completion";
import { database } from "./helpers";

const model = buildModel(
  "modeloLogico\ntabela Colaborador {\n  id_colaborador: int [pk]\n  Nome: text\n}\ntabela Ação {\n  id: int [pk]\n  Título: text\n}"
);
let pg: PGlite;
let schema: SchemaInfo;

beforeAll(async () => {
  ({ pg, schema } = await database(`${model.ddl}\nCREATE TABLE "Com Espaco" (id int); CREATE TABLE "order" (id int);`));
});
afterAll(() => pg.close());

/** Aceita a sugestão `label` no ponto marcado com | e devolve o SQL que ficaria no editor. */
async function accept(marked: string, label: string) {
  const pos = marked.indexOf("|");
  const doc = marked.replace("|", "");
  const context = new CompletionContext(EditorState.create({ doc, extensions: PostgreSQL.language }), pos, true);
  const result = await schemaCompletions(schema)(context);
  const option = result!.options.find((o) => o.label.replace(/^"|"$/g, "") === label)!;
  return doc.slice(0, result!.from) + (option.apply ?? option.label) + doc.slice(result!.to ?? pos);
}

it.each([
  ["SELECT * FROM |", "Colaborador", 'SELECT * FROM "Colaborador"'],
  ["SELECT * FROM Col|", "Colaborador", 'SELECT * FROM "Colaborador"'],
  ['SELECT * FROM "Col|"', "Colaborador", 'SELECT * FROM "Colaborador"'],
  ['SELECT c.| FROM "Colaborador" c', "Nome", 'SELECT c."Nome" FROM "Colaborador" c'],
  ['SELECT c.| FROM "Colaborador" c', "id_colaborador", 'SELECT c.id_colaborador FROM "Colaborador" c'],
  ["SELECT * FROM |", "Ação", 'SELECT * FROM "Ação"'],
  ['SELECT a.| FROM "Ação" a', "Título", 'SELECT a."Título" FROM "Ação" a'],
  ["SELECT * FROM |", "Com Espaco", 'SELECT * FROM "Com Espaco"'],
  ["SELECT * FROM |", "order", 'SELECT * FROM "order"']
])("%s + %s", async (marked, label, expected) => {
  const sql = await accept(marked, label);
  expect(sql).toBe(expected);
  await pg.query(sql); // o Postgres aceita o que foi sugerido
});
