import { types, type PGlite, type Results } from "@electric-sql/pglite";
import { MAX_ROWS, MAX_TRACKED_ROWS } from "./limits";
import type { Cell, DbError, ResultSet, RunOutcome, SchemaInfo, TableDiff, TableInfo, TxStatus } from "./types";

const asText = (value: string) => value;
/** Mantém o texto original do Postgres, sem converter datas e números para tipos do JavaScript. */
const rawParsers = Object.fromEntries(Object.keys(types.parsers).map((oid) => [oid, asText]));
rawParsers[types.BOOL] = (value) => (value === "t" ? "true" : "false");

const SYNC_MESSAGE = new Uint8Array([0x53, 0, 0, 0, 4]);

const SCHEMA_SQL = `
SELECT c.relname AS name, quote_ident(c.relname) AS ident, c.relkind::text AS kind,
  COALESCE((
    SELECT json_agg(json_build_object(
      'name', a.attname, 'ident', quote_ident(a.attname), 'type', format_type(a.atttypid, a.atttypmod),
      'notNull', a.attnotnull, 'num', a.attnum,
      'isSerial', COALESCE(pg_get_expr(d.adbin, d.adrelid) LIKE 'nextval(%', false) OR a.attidentity <> ''
    ) ORDER BY a.attnum)
    FROM pg_attribute a LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
  ), '[]') AS columns,
  COALESCE((
    SELECT json_agg(json_build_object(
      'name', k.conname, 'type', k.contype, 'columns', k.conkey,
      'refTable', r.relname,
      'refColumns', (SELECT json_agg(ra.attname ORDER BY u.ord)
        FROM unnest(k.confkey) WITH ORDINALITY u(num, ord)
        JOIN pg_attribute ra ON ra.attrelid = k.confrelid AND ra.attnum = u.num)
    ) ORDER BY k.conname)
    FROM pg_constraint k LEFT JOIN pg_class r ON r.oid = k.confrelid
    WHERE k.conrelid = c.oid AND k.contype IN ('p', 'u', 'f')
  ), '[]') AS constraints,
  CASE WHEN c.relkind IN ('v', 'm') THEN rtrim(pg_get_viewdef(c.oid, true), E'; \n\r\t') END AS query,
  COALESCE((
    SELECT json_agg(src.relname ORDER BY src.oid)
    FROM (
      SELECT DISTINCT cl.oid, cl.relname
      FROM pg_rewrite rw
      JOIN pg_depend d ON d.classid = 'pg_rewrite'::regclass AND d.objid = rw.oid AND d.refclassid = 'pg_class'::regclass
      JOIN pg_class cl ON cl.oid = d.refobjid
      JOIN pg_namespace ns ON ns.oid = cl.relnamespace
      WHERE c.relkind IN ('v', 'm') AND rw.ev_class = c.oid AND cl.oid <> c.oid AND ns.nspname = 'public' AND cl.relkind IN ('r', 'v', 'm')
    ) src
  ), '[]') AS depends_on
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'v', 'm')
ORDER BY c.oid`;

interface RawColumn {
  name: string;
  ident: string;
  type: string;
  notNull: boolean;
  num: number;
  isSerial: boolean;
}
interface RawConstraint {
  name: string;
  type: "p" | "u" | "f";
  columns: number[];
  refTable: string | null;
  refColumns: string[] | null;
}

export async function getTxStatus(pg: PGlite): Promise<TxStatus> {
  const { messages } = await pg.execProtocol(SYNC_MESSAGE, { syncToFs: false, throwOnError: false });
  const ready = messages.find((m) => m.name === "readyForQuery") as { status?: string } | undefined;
  return (ready?.status as TxStatus) ?? "I";
}

export async function readSchema(pg: PGlite): Promise<SchemaInfo> {
  const { rows } = await pg.query<{
    name: string;
    ident: string;
    kind: string;
    columns: RawColumn[];
    constraints: RawConstraint[];
    query: string | null;
    depends_on: string[];
  }>(SCHEMA_SQL);
  return {
    tables: rows.map((row): TableInfo => {
      const nameOf = (num: number) => row.columns.find((c) => c.num === num)!.name;
      const keys = row.constraints.filter((k) => k.type !== "f").map((k) => ({ ...k, cols: k.columns.map(nameOf) }));
      const fks = row.constraints
        .filter((k) => k.type === "f")
        .map((k) => ({
          name: k.name,
          columns: k.columns.map(nameOf),
          refTable: k.refTable!,
          refColumns: k.refColumns!
        }));
      const pk = keys.find((k) => k.type === "p")?.cols ?? [];
      return {
        name: row.name,
        ident: row.ident,
        kind: row.kind === "r" ? "table" : row.kind === "v" ? "view" : "materialized",
        columns: row.columns.map(({ num: _num, ...col }) => ({
          ...col,
          isPk: pk.includes(col.name),
          isFk: fks.some((fk) => fk.columns.includes(col.name))
        })),
        uniques: keys.sort((a, b) => (a.type === b.type ? 0 : a.type === "p" ? -1 : 1)).map((k) => k.cols),
        foreignKeys: fks,
        query: row.query,
        dependsOn: row.depends_on
      };
    })
  };
}

interface Snapshot {
  columns: string[];
  pk: number[];
  rows: Map<string, Cell[]>;
}

async function takeSnapshots(pg: PGlite, schema: SchemaInfo): Promise<Map<string, Snapshot>> {
  const snapshots = new Map<string, Snapshot>();
  for (const table of schema.tables) {
    const pk = table.columns.flatMap((c, i) => (c.isPk ? [i] : []));
    if (table.kind !== "table" || pk.length === 0) continue;
    const cols = table.columns.map((c) => c.ident).join(", ");
    const { rows } = await pg.query<Cell[]>(
      `SELECT ${cols} FROM public.${table.ident} LIMIT ${MAX_TRACKED_ROWS + 1}`,
      [],
      { rowMode: "array", parsers: rawParsers }
    );
    if (rows.length > MAX_TRACKED_ROWS) continue;
    snapshots.set(table.name, {
      columns: table.columns.map((c) => c.name),
      pk,
      rows: new Map(rows.map((row) => [JSON.stringify(pk.map((i) => row[i])), row]))
    });
  }
  return snapshots;
}

function diffSnapshots(before: Map<string, Snapshot>, after: Map<string, Snapshot>, existed: Set<string>): TableDiff[] {
  const diffs: TableDiff[] = [];
  for (const [table, now] of after) {
    const old = before.get(table);
    if (!old && existed.has(table)) continue; // passava do limite antes: não há com o que comparar
    if (old && (old.columns.join("\0") !== now.columns.join("\0") || old.pk.join() !== now.pk.join())) continue;
    const diff: TableDiff = { table, columns: now.columns, inserted: [], updated: [], deleted: [] };
    for (const [key, row] of now.rows) {
      const prev = old?.rows.get(key);
      if (!prev) diff.inserted.push(row);
      else if (prev.some((cell, i) => cell !== row[i])) diff.updated.push({ before: prev, after: row });
    }
    for (const [key, row] of old?.rows ?? []) if (!now.rows.has(key)) diff.deleted.push(row);
    if (diff.inserted.length || diff.updated.length || diff.deleted.length) diffs.push(diff);
  }
  return diffs;
}

function toResultSet(result: Results): ResultSet {
  const rows = result.rows as unknown as Cell[][];
  const command = result.command ?? "";
  return {
    command,
    fields: result.fields.map((f) => f.name),
    types: result.fields.map((f) => f.dataTypeID),
    rows: rows.slice(0, MAX_ROWS),
    count: result.fields.length ? rows.length : (result.rowCount ?? result.affectedRows ?? 0)
  };
}

export function toDbError(error: unknown): DbError {
  const e = error as Record<string, unknown>;
  const text = (key: string) => (typeof e?.[key] === "string" ? (e[key] as string) : undefined);
  const position = Number(text("position"));
  return {
    message: text("message") ?? String(error),
    code: text("code"),
    detail: text("detail"),
    hint: text("hint"),
    position: Number.isFinite(position) && position > 0 ? position : undefined,
    table: text("table"),
    column: text("column"),
    constraint: text("constraint")
  };
}

/** Executa o SQL do aluno e descreve o que mudou. Nunca lança erro de SQL: ele vem em `error`. */
export async function runSql(pg: PGlite, sql: string, previous: SchemaInfo, track: boolean): Promise<RunOutcome> {
  const canRead = (await getTxStatus(pg)) !== "E";
  const before = track && canRead ? await takeSnapshots(pg, previous) : null;

  let results: ResultSet[] = [];
  let error: DbError | null = null;
  try {
    results = (await pg.exec(sql, { rowMode: "array", parsers: rawParsers })).map(toResultSet);
  } catch (e) {
    error = toDbError(e);
  }

  const tx = await getTxStatus(pg);
  if (tx === "E") return { results, error, tx, schema: previous, diffs: [] };
  const schema = await readSchema(pg);
  const existed = new Set(previous.tables.map((t) => t.name));
  const diffs = before ? diffSnapshots(before, await takeSnapshots(pg, schema), existed) : [];
  return { results, error, tx, schema, diffs };
}
