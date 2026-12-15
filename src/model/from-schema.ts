import type { ColumnInfo, SchemaInfo, TableInfo } from "../engine/types";
import {
  stringifyLogicalAST,
  type LogicalAST,
  type LogicalColumn,
  type LogicalRelation,
  type LogicalTable,
  type LogicalView,
  type LogicalViewDependency
} from "./neko";

const SHORT_TYPES: [RegExp, string][] = [
  [/^character varying/, "varchar"],
  [/^character/, "char"],
  [/^timestamp(\(\d\))? without time zone/, "timestamp"],
  [/^timestamp(\(\d\))? with time zone/, "timestamptz"],
  [/^time(\(\d\))? without time zone/, "time"],
  [/^numeric/, "decimal"]
];

export const shortType = (type: string): string =>
  SHORT_TYPES.reduce((t, [pattern, short]) => t.replace(pattern, short), type);

const SIMPLE_ID = /^[A-Za-z0-9_À-ÿ]+$/;
const canDot = (table: string, column: string) => !/\s/.test(table) && !/\s/.test(column);

function dslType(column: ColumnInfo): string {
  if (column.isSerial) {
    if (column.type === "bigint") return "bigserial";
    if (column.type === "smallint") return "smallserial";
    return "serial";
  }
  const short = shortType(column.type);
  return short === "integer" ? "int" : short;
}

function toLogicalColumn(column: ColumnInfo, table: TableInfo): LogicalColumn {
  const pkCols = table.columns.filter((c) => c.isPk).map((c) => c.name);
  const isSinglePk = pkCols.length === 1 && pkCols[0] === column.name;
  const isUnique = !isSinglePk && table.uniques.some((u) => u.length === 1 && u[0] === column.name);
  const fk = table.foreignKeys.find(
    (k) => k.columns.length === 1 && k.refColumns.length === 1 && k.columns[0] === column.name
  );
  const references =
    fk && SIMPLE_ID.test(fk.refTable) && SIMPLE_ID.test(fk.refColumns[0])
      ? { table: fk.refTable, column: fk.refColumns[0] }
      : null;

  return {
    name: column.name,
    dataType: dslType(column),
    isPk: column.isPk,
    isFk: column.isFk,
    isNotNull: column.notNull,
    isUnique,
    references
  };
}

/** Monta um modelo lógico do Neko Model a partir das tabelas e views existentes no banco. */
export function schemaToLogicalAst(schema: SchemaInfo, title = "Banco vazio"): LogicalAST {
  const knownTables = new Set(schema.tables.filter((t) => t.kind === "table").map((t) => t.name));
  const knownNodes = new Set(schema.tables.map((t) => t.name));

  const tables: LogicalTable[] = [];
  const views: LogicalView[] = [];
  const relations: LogicalRelation[] = [];
  const viewDependencies: LogicalViewDependency[] = [];

  for (const item of schema.tables) {
    if (item.kind === "table") {
      tables.push({
        id: item.name,
        columns: item.columns.map((c) => toLogicalColumn(c, item))
      });
      for (const fk of item.foreignKeys) {
        if (!knownTables.has(fk.refTable)) continue;
        const fkCols = fk.columns
          .map((name) => item.columns.find((c) => c.name === name))
          .filter((c): c is ColumnInfo => Boolean(c));
        const allNotNull = fkCols.length > 0 && fkCols.every((c) => c.notNull);
        const allInPk = fkCols.length > 0 && fkCols.every((c) => c.isPk);
        const exactUnique = item.uniques.some(
          (u) => u.length === fk.columns.length && fk.columns.every((col) => u.includes(col))
        );
        const single = fk.columns.length === 1 && fk.refColumns.length === 1;

        relations.push({
          id: `rel_${relations.length + 1}`,
          from: fk.refTable,
          to: item.name,
          fromColumn: single && canDot(fk.refTable, fk.refColumns[0]) ? fk.refColumns[0] : null,
          toColumn: single && canDot(item.name, fk.columns[0]) ? fk.columns[0] : null,
          fromCard: allNotNull ? "1" : "0..1",
          toCard: exactUnique ? "0..1" : "0..N",
          identifying: allInPk
        });
      }
    } else {
      views.push({
        id: item.name,
        materialized: item.kind === "materialized",
        columns: item.columns.map((c) => ({ name: c.name, dataType: dslType(c) })),
        query: item.query ?? null
      });
      for (const source of item.dependsOn ?? []) {
        if (knownNodes.has(source) && source !== item.name) {
          viewDependencies.push({
            id: `vdep_${viewDependencies.length + 1}`,
            from: source,
            to: item.name
          });
        }
      }
    }
  }

  return {
    kind: "logical",
    config: { title, notation: "both", dialect: "postgresql" },
    tables,
    views,
    relations,
    viewDependencies
  };
}

export function schemaToDsl(schema: SchemaInfo, title = "Banco vazio"): string {
  return stringifyLogicalAST(schemaToLogicalAst(schema, title));
}
