import type { ColumnInfo, ForeignKeyInfo, SchemaInfo, TableInfo } from "../engine/types";
import { hash, Random } from "./random";
import { makeValue, personName } from "./values";

export const ROWS = 10;
const MAX_ATTEMPTS = 60;

type Row = Record<string, string | null>;

export interface GeneratedSeed {
  /** Na ordem em que devem ser executadas. */
  tables: { table: string; sql: string }[];
  /** Tabelas que ficaram vazias porque uma coluna obrigatória não pôde ser preenchida. */
  skipped: string[];
}

/** Gera dados fictícios a partir da estrutura do banco. A mesma estrutura sempre gera os mesmos dados. */
export function generateSeed(schema: SchemaInfo): GeneratedSeed {
  const tables = sortByDependency(schema.tables.filter((t) => t.kind === "table"));
  const signature = hash(JSON.stringify([...tables].sort(byName).map(describe)));
  const rowsByTable = new Map<string, Row[]>();
  const result: GeneratedSeed = { tables: [], skipped: [] };

  for (const table of tables) {
    const rows = makeRows(table, tables, rowsByTable, new Random(signature ^ hash(table.name)));
    rowsByTable.set(table.name, rows);
    if (rows.length) result.tables.push({ table: table.name, sql: toSql(table, rows) });
    else result.skipped.push(table.name);
  }
  return result;
}

const byName = (a: TableInfo, b: TableInfo) => (a.name < b.name ? -1 : 1);

const describe = (t: TableInfo) => [
  t.name,
  t.columns.map((c) => [c.name, c.type, c.notNull]),
  t.uniques,
  t.foreignKeys.map((f) => [f.columns, f.refTable, f.refColumns])
];

function makeRows(table: TableInfo, all: TableInfo[], done: Map<string, Row[]>, random: Random): Row[] {
  const rows: Row[] = [];
  const used = table.uniques.map(() => new Set<string>());
  const fkColumns = new Set(table.foreignKeys.flatMap((f) => f.columns));
  const parents = new Map(table.foreignKeys.map((fk) => [fk, eligibleParents(table, fk, all, done)]));

  for (let i = 0; i < ROWS; i++) {
    const row = makeRow(i);
    if (!row) break;
    rows.push(row);
  }
  return rows;

  function makeRow(index: number): Row | null {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const row: Row = {};
      const person = personName(random);
      for (const column of table.columns) {
        if (fkColumns.has(column.name)) continue;
        const value = wantsNull(table, column, index)
          ? null
          : makeValue({ table: table.name, column, row: index, attempt, unique: isUniqueAlone(table, column), person, random });
        if (value === null && column.notNull) return null;
        row[column.name] = value;
      }
      if (!fillForeignKeys(row, index)) continue;

      const keys = table.uniques.map((cols) =>
        cols.some((c) => row[c] === null) ? null : JSON.stringify(cols.map((c) => row[c]))
      );
      if (keys.some((key, k) => key !== null && used[k].has(key))) continue;
      keys.forEach((key, k) => key !== null && used[k].add(key));
      return row;
    }
    return null;
  }

  function fillForeignKeys(row: Row, index: number): boolean {
    for (const fk of table.foreignKeys) {
      const self = fk.refTable === table.name;
      const optional = table.columns.find((c) => fk.columns.includes(c.name) && !c.notNull);
      // Duas FKs podem dividir uma coluna: a segunda respeita o que a primeira escolheu
      const options = (self ? rows : parents.get(fk)!).filter((parent) =>
        fk.columns.every((c, i) => row[c] === undefined || row[c] === parent[fk.refColumns[i]])
      );
      if (optional && (options.length === 0 || wantsNull(table, optional, index))) {
        for (const c of fk.columns) row[c] ??= null;
        if (fk.columns.every((c) => row[c] !== null)) return false;
      } else if (options.length) {
        const parent = random.pick(options);
        fk.columns.forEach((c, i) => (row[c] = parent[fk.refColumns[i]]));
      } else if (self && fk.refColumns.every((c) => row[c] != null)) {
        fk.columns.forEach((c, i) => (row[c] = row[fk.refColumns[i]])); // obrigatória: aponta para si mesma
      } else return false;
    }
    return table.columns.every((c) => !c.notNull || row[c.name] != null);
  }
}

/**
 * Deixa alguns pais sem filhos, para que INNER JOIN e LEFT JOIN deem respostas diferentes.
 * Em especializações, divide os pais entre as subclasses.
 */
function eligibleParents(table: TableInfo, fk: ForeignKeyInfo, all: TableInfo[], done: Map<string, Row[]>): Row[] {
  const rows = done.get(fk.refTable) ?? [];
  const extendsParent = (t: TableInfo) =>
    t.name !== fk.refTable && t.foreignKeys.some((f) => f.refTable === fk.refTable && sameColumns(f.columns, t.uniques[0]));
  const siblings = all.filter(extendsParent);
  if (siblings.length > 1 && siblings.length <= rows.length && sameColumns(fk.columns, table.uniques[0])) {
    const position = siblings.indexOf(table);
    return rows.filter((_, i) => i % siblings.length === position);
  }
  if (rows.length < 2) return rows;
  return rows.slice(0, rows.length - Math.max(1, Math.floor(rows.length / 5)));
}

const sameColumns = (a: string[], b: string[] | undefined) =>
  b !== undefined && a.length === b.length && a.every((c) => b.includes(c));

const isUniqueAlone = (table: TableInfo, column: ColumnInfo) =>
  table.uniques.some((cols) => cols.length === 1 && cols[0] === column.name);

/** Um NULL a cada quatro linhas, em posições diferentes para cada coluna. */
const wantsNull = (table: TableInfo, column: ColumnInfo, row: number) =>
  !column.notNull && (row + hash(`${table.name}.${column.name}`)) % 4 === 0;

/** Pais antes dos filhos. Parte da ordem alfabética para que a ordem do modelo não mude os dados. */
function sortByDependency(tables: TableInfo[]): TableInfo[] {
  const sorted: TableInfo[] = [];
  const visited = new Set<string>();
  const visit = (table: TableInfo) => {
    if (visited.has(table.name)) return;
    visited.add(table.name);
    for (const fk of table.foreignKeys) {
      const parent = tables.find((t) => t.name === fk.refTable);
      if (parent) visit(parent);
    }
    sorted.push(table);
  };
  [...tables].sort(byName).forEach(visit);
  return sorted;
}

const literal = (value: string | null) => (value === null ? "NULL" : `'${value.replace(/'/g, "''")}'`);

function toSql(table: TableInfo, rows: Row[]): string {
  const columns = table.columns.map((c) => c.ident).join(", ");
  const values = rows.map((row) => `  (${table.columns.map((c) => literal(row[c.name])).join(", ")})`);
  const sequences = table.columns
    .filter((c) => c.isSerial)
    .map(
      (c) =>
        `SELECT setval(pg_get_serial_sequence(${literal(table.ident)}, ${literal(c.name)}), (SELECT MAX(${c.ident}) FROM ${table.ident}));`
    );
  return [`INSERT INTO ${table.ident} (${columns}) VALUES\n${values.join(",\n")};`, ...sequences].join("\n");
}

/** Views materializadas nascem vazias e precisam ser atualizadas depois dos dados. */
export function refreshViews(schema: SchemaInfo): string {
  return schema.tables
    .filter((t) => t.kind === "materialized")
    .map((t) => `REFRESH MATERIALIZED VIEW ${t.ident};`)
    .join("\n");
}
