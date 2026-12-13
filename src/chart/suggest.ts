import type { Cell, ResultSet, SchemaInfo } from "../engine/types";
import { plural } from "../ui/dom";

export type ChartKind = "number" | "bars" | "line" | "pie";

export interface Series {
  name: string;
  /** Valor para calcular tamanhos; `null` quando não há o que desenhar. */
  values: (number | null)[];
  /** Valor como o Postgres escreve, igual ao da tabela. */
  texts: string[];
}

export interface Chart {
  kind: ChartKind;
  /** Nome da coluna usada como rótulo; vazio quando não há. */
  label: string;
  labels: string[];
  /** Só no gráfico de linha: o instante de cada ponto. */
  times: number[];
  series: Series[];
  /** Só na pizza: a soma das partes. */
  total: string;
}

export interface Option {
  value: string;
  text: string;
}

/** O que o aluno escolheu. O que faltar, ou não servir para o resultado, é decidido aqui. */
export interface Choice {
  kind?: string;
  label?: string;
  measure?: string;
}

export interface Suggestion {
  /** `null` quando não há gráfico adequado: `text` traz o motivo e `tip`, o que mudar no SQL. */
  chart: Chart | null;
  text: string;
  tip: string;
  notes: string[];
  kinds: Option[];
  labels: Option[];
  measures: Option[];
  chosen: Choice;
}

export const MAX_BARS = 30;
const MAX_SLICES = 6;
const MAX_COMPARED = 3;
const MAX_SCALE_RATIO = 10;
const COMPARE = "compare";

const INTEGERS = new Set([20, 21, 23]);
const DECIMALS = new Set([700, 701, 1700]);
const TIMES = new Set([1082, 1114, 1184]);

const KIND_NAMES: Record<ChartKind, string> = { number: "Número", bars: "Barras", line: "Linha", pie: "Pizza" };

/** Nomes que o Postgres dá a uma coluna calculada quando falta o `AS`. */
const UNNAMED = new Set(["?column?", "count", "sum", "avg", "min", "max", "round", "extract", "date_part", "coalesce", "abs", "ceil", "floor", "case"]);

interface Column {
  index: number;
  name: string;
  role: "measure" | "text" | "time" | "key";
  integer: boolean;
}

function classify({ fields, types }: ResultSet, schema: SchemaInfo): Column[] {
  const keys = new Set(schema.tables.flatMap((t) => t.columns.filter((c) => c.isPk || c.isFk).map((c) => c.name)));
  return fields.map((field, index) => {
    const integer = INTEGERS.has(types[index]);
    const numeric = integer || DECIMALS.has(types[index]);
    const isKey = keys.has(field) || /^(ano|m[eê]s|dia)(_|$)/i.test(field);
    return {
      index,
      name: fields.filter((f) => f === field).length > 1 ? `${field} (coluna ${index + 1})` : field,
      role: numeric ? (isKey ? "key" : "measure") : TIMES.has(types[index]) ? "time" : "text",
      integer
    };
  });
}

const toNumber = (cell: Cell): number | null => {
  const value = cell === null ? NaN : Number(cell);
  return Number.isFinite(value) ? value : null;
};

/** Lê `2026-03-15`, `2026-03-15 10:20:30.5` e `2026-03-15 10:20:30-03`. */
function toTime(cell: Cell): number | null {
  const match = /^(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d:\d\d(?:\.\d{1,3})?)\d*([+-]\d\d(?::\d\d)?)?)?$/.exec(cell ?? "");
  if (!match) return null;
  const [, date, clock = "00:00:00", zone = "Z"] = match;
  const time = Date.parse(`${date}T${clock}${zone.length === 3 ? `${zone}:00` : zone}`);
  return Number.isNaN(time) ? null : time;
}

function findRepeated(values: Cell[]): Cell | undefined {
  const seen = new Set<Cell>();
  return values.find((value) => seen.has(value) || !seen.add(value));
}

/** Soma escrita com as mesmas casas decimais das partes. */
function sumText(series: Series): string {
  const places = Math.max(...series.texts.map((t) => /\.(\d+)$/.exec(t)?.[1].length ?? 0));
  return series.values.reduce<number>((sum, v) => sum + (v ?? 0), 0).toFixed(Math.min(places, 20));
}

const quoted = (name: string) => `“${name}”`;
const list = (names: string[]) => new Intl.ListFormat("pt-BR").format(names.map(quoted));
const option = (c: Column): Option => ({ value: String(c.index), text: c.name });

/** Decide como desenhar um resultado ou explica por que não dá. Nunca soma nem junta linhas. */
export function suggestChart(result: ResultSet, schema: SchemaInfo, choice: Choice = {}): Suggestion {
  const { rows } = result;
  const columns = classify(result, schema);
  const measures = columns.filter((c) => c.role === "measure");
  const candidates = (["text", "time", "key"] as const).flatMap((role) => columns.filter((c) => c.role === role));
  const column = (c: Column) => rows.map((row) => row[c.index]);

  const suggestion: Suggestion = { chart: null, text: "", tip: "", notes: [], kinds: [], labels: [], measures: [], chosen: {} };
  const noChart = (text: string, tip: string): Suggestion => ({ ...suggestion, notes: [], text, tip });

  if (result.count > rows.length) {
    return noChart(
      `O resultado tem ${plural(result.count, "linha", "linhas")}, mas só ${rows.length} chegam à tela. O gráfico ficaria incompleto.`,
      "Filtre com `WHERE` ou resuma as linhas com `GROUP BY`."
    );
  }
  if (!measures.length) {
    return noChart(
      "Este resultado não tem uma quantidade para desenhar, só textos, datas ou identificadores.",
      "Para comparar quantidades, conte as linhas de cada grupo com `COUNT(*)` e `GROUP BY`."
    );
  }

  // ---------- Medida ----------
  const peaks = measures.map((c) => Math.max(...column(c).map((cell) => Math.abs(toNumber(cell) ?? -1))));
  const scales = peaks.filter((peak) => peak !== 0);
  const comparable =
    rows.length > 1 &&
    measures.length > 1 &&
    measures.length <= MAX_COMPARED &&
    peaks.every((_, i) => column(measures[i]).some((cell) => toNumber(cell) !== null)) &&
    measures.every((c) => c.integer === measures[0].integer) &&
    (!scales.length || Math.max(...scales) <= MAX_SCALE_RATIO * Math.min(...scales));
  suggestion.measures = measures.map(option);
  if (comparable) suggestion.measures.unshift({ value: COMPARE, text: `Comparar ${list(measures.map((c) => c.name))}` });
  const withValues = measures.find((c) => column(c).some((cell) => toNumber(cell) !== null)) ?? measures[0];
  const measure =
    suggestion.measures.find((o) => o.value === choice.measure)?.value ?? (comparable ? COMPARE : String(withValues.index));
  suggestion.chosen.measure = measure;
  const selected = measure === COMPARE ? measures : measures.filter((c) => String(c.index) === measure);
  const measureNames = list(selected.map((c) => c.name));

  if (selected.some((c) => UNNAMED.has(result.fields[c.index]))) {
    suggestion.notes.push("Dica: dê um nome à medida com `AS`, como em `COUNT(*) AS total`.");
  }

  // ---------- Rótulo ----------
  const unique = candidates.filter((c) => findRepeated(column(c)) === undefined);
  const label = candidates.find((c) => String(c.index) === choice.label) ?? unique[0] ?? candidates.at(0);
  if (label) {
    suggestion.labels = candidates.map(option);
    suggestion.chosen.label = String(label.index);
  }

  if (!selected.some((c) => column(c).some((cell) => toNumber(cell) !== null))) {
    return noChart(`Todos os valores de ${measureNames} são nulos. Não há o que desenhar.`, "Confira a condição do `WHERE` ou do `JOIN`.");
  }

  const build = (kind: ChartKind, order: number[], times: number[] = []): Chart => ({
    kind,
    label: label?.name ?? "",
    labels: order.map((i) => (label ? (rows[i][label.index] ?? "NULL") || "(texto vazio)" : "")),
    times,
    series: selected.map((c) => ({
      name: c.name,
      values: order.map((i) => toNumber(rows[i][c.index])),
      texts: order.map((i) => rows[i][c.index] ?? "NULL")
    })),
    total: ""
  });

  if (rows.length === 1) {
    return {
      ...suggestion,
      chart: build("number", [0]),
      kinds: [{ value: "number", text: KIND_NAMES.number }],
      chosen: { ...suggestion.chosen, kind: "number" },
      text: "O resultado tem uma linha só: o número em destaque já diz tudo."
    };
  }
  if (!label) {
    return noChart(
      `Há ${rows.length} valores de ${measureNames}, mas nada diz a que cada um se refere.`,
      "Inclua no `SELECT` uma coluna que identifique cada linha, como um nome ou uma data."
    );
  }
  const repeated = findRepeated(column(label));
  if (repeated !== undefined) {
    return noChart(
      `${quoted(repeated ?? "NULL")} aparece em mais de uma linha na coluna ${quoted(label.name)}. O gráfico precisa de um valor para cada rótulo.`,
      "Junte as linhas repetidas com `GROUP BY` e uma função como `SUM`, `AVG` ou `COUNT`."
    );
  }

  // ---------- Tipo ----------
  const hasValue = (i: number) => selected.some((c) => toNumber(rows[i][c.index]) !== null);
  const all = rows.map((_, i) => i);
  const drawn = all.filter(hasValue);
  const times = column(label).map(label.role === "time" ? toTime : () => null);
  // Uma data sem valor continua na linha do tempo, como uma falha no traço
  const dated = all.filter((i) => times[i] !== null).sort((a, b) => times[a]! - times[b]!);
  const parts = selected.length === 1 ? drawn.map((i) => toNumber(rows[i][selected[0].index])!) : [];

  const kinds: ChartKind[] = [];
  if (dated.filter(hasValue).length > 1) kinds.push("line");
  if (drawn.length <= MAX_BARS) kinds.push("bars");
  if (
    label.role !== "time" &&
    parts.length <= MAX_SLICES &&
    parts.every((v) => v >= 0) &&
    parts.filter((v) => v > 0).length > 1
  ) {
    kinds.push("pie");
  }
  if (!kinds.length) {
    return noChart(
      `Seriam ${drawn.length} barras, e o gráfico ficaria difícil de ler. O limite é de ${MAX_BARS}.`,
      "Agrupe as linhas com `GROUP BY` ou fique só com as maiores, usando `ORDER BY` e `LIMIT 10`."
    );
  }
  const kind = kinds.find((k) => k === choice.kind) ?? kinds[0];
  const order = kind === "line" ? dated : drawn;
  const chart = build(kind, order, kind === "line" ? order.map((i) => times[i]!) : []);
  if (kind === "pie") chart.total = sumText(chart.series[0]);

  const missing = all.filter((i) => !order.includes(i) || selected.some((c) => toNumber(rows[i][c.index]) === null)).length;
  if (missing) {
    suggestion.notes.unshift(
      `${plural(missing, "linha tem", "linhas têm")} valor ou data em falta (NULL) e não ${missing === 1 ? "aparece" : "aparecem"} por completo no gráfico.`
    );
  }

  return {
    ...suggestion,
    chart,
    kinds: kinds.map((k) => ({ value: k, text: KIND_NAMES[k] })),
    chosen: { ...suggestion.chosen, kind },
    text: {
      number: "",
      bars: `Cada barra mostra ${measureNames} de um valor de ${quoted(label.name)}, na ordem das linhas da tabela.`,
      line: `A linha mostra como ${measureNames} ${selected.length > 1 ? "mudam" : "muda"} ao longo de ${quoted(label.name)}.`,
      pie: `Cada fatia é uma parte da soma de ${measureNames}, que dá ${chart.total}.`
    }[kind]
  };
}
