export interface ColumnInfo {
  name: string;
  /** Nome pronto para uso em SQL, com aspas quando necessário. */
  ident: string;
  type: string;
  notNull: boolean;
  isPk: boolean;
  isFk: boolean;
  /** Preenchida sozinha pelo banco (SERIAL). */
  isSerial: boolean;
}

export interface ForeignKeyInfo {
  name: string;
  columns: string[];
  refTable: string;
  refColumns: string[];
}

export interface TableInfo {
  name: string;
  ident: string;
  kind: "table" | "view" | "materialized";
  columns: ColumnInfo[];
  /** PK e UNIQUE, cada uma como lista de colunas. */
  uniques: string[][];
  foreignKeys: ForeignKeyInfo[];
  /** Consulta SQL de uma view, sem o ponto e vírgula final. */
  query?: string | null;
  /** Tabelas e views do esquema `public` usadas por esta view. */
  dependsOn?: string[];
}

export interface SchemaInfo {
  tables: TableInfo[];
}

/** Os valores chegam como o texto que o Postgres exibe; `null` é NULL. */
export type Cell = string | null;

export interface ResultSet {
  command: string;
  fields: string[];
  /** Tipo de cada coluna, pelo código (OID) do Postgres. */
  types: number[];
  rows: Cell[][];
  /** Total de linhas devolvidas ou afetadas. */
  count: number;
}

export interface TableDiff {
  table: string;
  columns: string[];
  inserted: Cell[][];
  updated: { before: Cell[]; after: Cell[] }[];
  deleted: Cell[][];
}

export interface DbError {
  message: string;
  code?: string;
  detail?: string;
  hint?: string;
  /** Posição no SQL enviado, contada a partir de 1. */
  position?: number;
  table?: string;
  column?: string;
  constraint?: string;
}

/** Como o protocolo do Postgres informa: parado, em transação ou transação com erro. */
export type TxStatus = "I" | "T" | "E";

export interface RunOutcome {
  results: ResultSet[];
  error: DbError | null;
  tx: TxStatus;
  schema: SchemaInfo;
  diffs: TableDiff[];
}
