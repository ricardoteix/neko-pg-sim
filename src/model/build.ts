import {
  convertConceptualToLogical,
  detectDiagramKind,
  generateSQL,
  parseDSL,
  parseLogicalDSL,
  render,
  stringifyLogicalAST,
  type LogicalAST
} from "./neko";
import { Names } from "./names";
import type { DbError } from "../engine/types";

export const MAX_DSL_BYTES = 256 * 1024;

/** Problema no modelo, já explicado para o aluno. */
export class ModelError extends Error {
  constructor(
    message: string,
    public readonly technical?: string
  ) {
    super(message);
  }
}

export interface BuiltModel {
  title: string;
  ast: LogicalAST;
  names: Names;
  ddl: string;
  notices: string[];
}

export function buildModel(dsl: string): BuiltModel {
  if (new TextEncoder().encode(dsl).length > MAX_DSL_BYTES) {
    throw new ModelError("O modelo é grande demais. O limite é de 256 KB.");
  }
  if (!dsl.trim()) throw new ModelError("O modelo está vazio. Cole o código do Neko Model ou escolha um arquivo .nkm.");

  const notices: string[] = [];
  const ast = parseModel(dsl, notices);
  if (ast.tables.length === 0) throw new ModelError("Este modelo não tem nenhuma tabela para criar.");

  const dialect = ast.config.dialect;
  if (dialect && dialect !== "postgresql") {
    const name = dialect === "mysql" ? "MySQL" : "SQLite";
    notices.push(`O modelo foi feito para ${name}, mas aqui ele usa PostgreSQL. Alguns comandos podem ser diferentes.`);
  }

  const ddl = generateSQL(ast, { dialect: "postgresql" });
  const foreignKeys = readForeignKeys(ddl);
  const cycle = findCycle(foreignKeys);
  if (cycle) {
    throw new ModelError(
      `As tabelas ${cycle.join(" → ")} dependem umas das outras em círculo, e o simulador ainda não consegue criá-las. ` +
        "Para continuar, retire a marca fk de uma dessas ligações."
    );
  }
  for (const table of ast.tables) {
    for (const column of table.columns.filter((c) => c.isFk)) {
      const found = foreignKeys.some((fk) => fk.table === table.id && fk.columns.includes(column.name));
      if (!found) {
        notices.push(
          `A coluna ${table.id}.${column.name} está marcada como fk, mas o modelo não diz qual tabela ela referencia. Ela foi criada sem essa ligação.`
        );
      }
    }
  }
  return { title: ast.config.title ?? "Modelo importado", ast, names: Names.fromModel(ast), ddl, notices };
}

function parseModel(dsl: string, notices: string[]): LogicalAST {
  try {
    if (detectDiagramKind(dsl) === "logical") return parseLogicalDSL(dsl);
    const conceptual = parseDSL(dsl);
    const { ast } = convertConceptualToLogical(conceptual, { lang: "pt-br" });
    ast.config.title ??= conceptual.config.title;
    notices.push("O modelo conceitual foi convertido para o modelo lógico. Confira o resultado no diagrama.");
    return ast;
  } catch (error) {
    const { line, message } = error as { line?: number; message: string };
    const source = line ? dsl.split(/\r?\n/)[line - 1]?.trim() : "";
    throw new ModelError(
      line
        ? `Há um erro na linha ${line} do modelo${source ? `: ${source}` : "."}`
        : "Não foi possível entender este modelo. Ele deve começar com modeloLogico ou chenER.",
      message
    );
  }
}

/** Explica um erro do banco ao criar as tabelas do modelo. */
export function explainCreationError(error: DbError, ast: LogicalAST): ModelError {
  const type = error.code === "42704" ? /type "(.+?)" does not exist/.exec(error.message)?.[1] : undefined;
  if (type) {
    for (const table of ast.tables) {
      const column = table.columns.find((c) => c.dataType.toLowerCase().startsWith(type.toLowerCase()));
      if (column) {
        return new ModelError(
          `O tipo ${column.dataType}, usado em ${table.id}.${column.name}, não existe no PostgreSQL. Troque-o, por exemplo, por varchar(100).`,
          error.message
        );
      }
    }
    return new ModelError(`O tipo ${type} não existe no PostgreSQL.`, error.message);
  }
  return new ModelError("O banco não conseguiu criar as tabelas deste modelo.", error.message);
}

export function renderDiagram(ast: LogicalAST): string {
  return render(stringifyLogicalAST(ast), { lang: "pt-br" });
}

interface DdlForeignKey {
  table: string;
  columns: string[];
  refTable: string;
}

const IDENT = `(?:"(?:[^"]|"")*"|[A-Za-z_][A-Za-z0-9_]*)`;
const unquote = (id: string) => (id.startsWith('"') ? id.slice(1, -1).replace(/""/g, '"') : id);

function readForeignKeys(ddl: string): DdlForeignKey[] {
  const create = new RegExp(`^CREATE TABLE IF NOT EXISTS (${IDENT}) \\($`);
  const foreign = new RegExp(`^  CONSTRAINT ${IDENT} FOREIGN KEY \\((.+?)\\) REFERENCES (${IDENT}) \\(`);
  const keys: DdlForeignKey[] = [];
  let table = "";
  for (const line of ddl.split("\n")) {
    const created = create.exec(line);
    if (created) table = unquote(created[1]);
    const found = foreign.exec(line);
    if (found) {
      const columns = (found[1].match(new RegExp(IDENT, "g")) ?? []).map(unquote);
      keys.push({ table, columns, refTable: unquote(found[2]) });
    }
  }
  return keys;
}

/** Devolve o ciclo com o primeiro nome repetido no fim. Autorreferência não conta: o Postgres a aceita. */
function findCycle(keys: DdlForeignKey[]): string[] | null {
  const done = new Set<string>();
  const visit = (table: string, path: string[]): string[] | null => {
    if (path.includes(table)) return [...path.slice(path.indexOf(table)), table];
    if (done.has(table)) return null;
    for (const key of keys) {
      if (key.table !== table || key.refTable === table) continue;
      const cycle = visit(key.refTable, [...path, table]);
      if (cycle) return cycle;
    }
    done.add(table);
    return null;
  };
  for (const { table } of keys) {
    const cycle = visit(table, []);
    if (cycle) return cycle;
  }
  return null;
}
