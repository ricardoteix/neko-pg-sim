import type { Cell, ResultSet, RunOutcome, TxStatus } from "../engine/types";
import { parseSelectClauses, type ParsedSelect } from "./select-clauses";

export const PREVIEW_LIMIT = 5;

export type SqlProbeRunner = (sql: string) => Promise<RunOutcome | null>;

export interface WrittenClauseSlot {
  /** Posição na escrita da consulta (1..7). */
  writtenOrder: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** Momento em que o SGBD avalia esta cláusula (5, 1, 2, 3, 4, 6, 7). */
  executionStep: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  keyword: string;
  used: boolean;
  code: string | null;
}

export interface StepPreview {
  caption: string;
  sql: string;
  fields: string[];
  rows: Cell[][];
  total: number;
  unit: "linha" | "grupo";
}

export interface ExecutionStepInfo {
  step: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  writtenOrder: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  clause: string;
  used: boolean;
  code: string | null;
  badge: string;
  /** Texto didático da etapa; trechos entre crases são exibidos como código. */
  explanation: string;
  preview: StepPreview | null;
}

export interface SelectStepsPlan {
  sql: string;
  writtenOrder: WrittenClauseSlot[];
  steps: ExecutionStepInfo[];
}

export type SelectStepsOutcome =
  | { kind: "unsupported"; title: string; text: string }
  | { kind: "aborted" }
  | { kind: "sql-error"; outcome: RunOutcome; sql: string; statementStart: number }
  | { kind: "steps"; plan: SelectStepsPlan };

const countLabel = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;

function limitKeyword(fullText: string): string {
  const upper = fullText.toUpperCase();
  const hasLimit = /\bLIMIT\b|\bFETCH\b/.test(upper);
  const hasOffset = /\bOFFSET\b/.test(upper);
  if (hasLimit && hasOffset) return "LIMIT / OFFSET";
  if (hasOffset) return "OFFSET";
  return upper.startsWith("FETCH") ? "FETCH" : "LIMIT";
}

function buildWrittenOrder(parsed: ParsedSelect): WrittenClauseSlot[] {
  const { clauses, hasJoin, distinct } = parsed;
  const selectKw = distinct ? `SELECT ${distinct.isOn ? "DISTINCT ON" : "DISTINCT"}` : "SELECT";
  return [
    { writtenOrder: 1, executionStep: 5, keyword: selectKw, used: true, code: clauses.select.fullText },
    {
      writtenOrder: 2,
      executionStep: 1,
      keyword: clauses.from && hasJoin ? "FROM / JOIN" : "FROM",
      used: Boolean(clauses.from),
      code: clauses.from?.fullText ?? null
    },
    { writtenOrder: 3, executionStep: 2, keyword: "WHERE", used: Boolean(clauses.where), code: clauses.where?.fullText ?? null },
    {
      writtenOrder: 4,
      executionStep: 3,
      keyword: "GROUP BY",
      used: Boolean(clauses.groupBy),
      code: clauses.groupBy?.fullText ?? null
    },
    { writtenOrder: 5, executionStep: 4, keyword: "HAVING", used: Boolean(clauses.having), code: clauses.having?.fullText ?? null },
    {
      writtenOrder: 6,
      executionStep: 6,
      keyword: "ORDER BY",
      used: Boolean(clauses.orderBy),
      code: clauses.orderBy?.fullText ?? null
    },
    {
      writtenOrder: 7,
      executionStep: 7,
      keyword: clauses.limit ? limitKeyword(clauses.limit.fullText) : "LIMIT",
      used: Boolean(clauses.limit),
      code: clauses.limit?.fullText ?? null
    }
  ];
}

function toPreview(
  result: ResultSet,
  sql: string,
  total: number,
  unit: "linha" | "grupo"
): StepPreview {
  const shown = result.rows.slice(0, PREVIEW_LIMIT);
  const one = unit;
  const many = unit === "grupo" ? "grupos" : "linhas";
  const caption =
    total === 0
      ? `Nenhum ${unit} nesta etapa.`
      : total > shown.length
        ? `Primeir${unit === "grupo" ? "os" : "as"} ${shown.length} de ${countLabel(total, one, many)} nesta etapa:`
        : `${countLabel(total, one, many)} nesta etapa:`;
  return {
    caption,
    sql,
    fields: result.fields,
    rows: shown,
    total,
    unit
  };
}

/**
 * Executa a consulta SELECT e as sondas intermediárias das 7 etapas em modo somente-leitura,
 * preservando os dados do banco e qualquer transação aberta pelo aluno.
 */
export async function buildSelectExecutionSteps(
  rawSql: string,
  initialTx: TxStatus,
  runner: SqlProbeRunner
): Promise<SelectStepsOutcome> {
  if (initialTx === "E") {
    return {
      kind: "unsupported",
      title: "A transação está com erro",
      text: "Desfaça a transação atual com ROLLBACK antes de usar o Passo a passo."
    };
  }

  const parsedOutcome = parseSelectClauses(rawSql);
  if (!parsedOutcome.ok) {
    return { kind: "unsupported", title: parsedOutcome.title, text: parsedOutcome.text };
  }
  const parsed = parsedOutcome.value;

  const wasInTx = initialTx === "T";
  const openCmd = wasInTx ? "SAVEPOINT _neko_step" : "BEGIN READ ONLY";
  const closeCmd = wasInTx ? "ROLLBACK TO SAVEPOINT _neko_step; RELEASE SAVEPOINT _neko_step" : "ROLLBACK";

  let aborted = false;
  const opened = await runner(openCmd);
  if (!opened) return { kind: "aborted" };

  const probe = async (probeSql: string): Promise<ResultSet | "aborted" | null> => {
    const save = "SAVEPOINT _neko_probe";
    const release = "RELEASE SAVEPOINT _neko_probe";
    const rollback = "ROLLBACK TO SAVEPOINT _neko_probe; RELEASE SAVEPOINT _neko_probe";
    if (!(await runner(save))) {
      aborted = true;
      return "aborted";
    }
    const outcome = await runner(probeSql);
    if (!outcome) {
      aborted = true;
      return "aborted";
    }
    if (outcome.error) {
      if (!(await runner(rollback))) {
        aborted = true;
        return "aborted";
      }
      return null;
    }
    if (!(await runner(release))) {
      aborted = true;
      return "aborted";
    }
    return outcome.results[0] ?? null;
  };

  const countFromResult = (result: ResultSet | null, fallback = 0): number =>
    result ? Number(result.rows[0]?.[0] ?? fallback) : fallback;

  try {
    // 1. Valida a consulta original sem nenhum prefixo, mantendo `error.position` exato
    const finalOutcome = await runner(parsed.sql);
    if (!finalOutcome) {
      aborted = true;
      return { kind: "aborted" };
    }
    if (finalOutcome.error) {
      return {
        kind: "sql-error",
        outcome: finalOutcome,
        sql: parsed.sql,
        statementStart: parsed.statementStart
      };
    }

    const finalResult = finalOutcome.results[0] ?? {
      command: "SELECT",
      fields: [],
      types: [],
      rows: [],
      count: 0
    };

    const { clauses } = parsed;
    const fromClause = clauses.from ? clauses.from.fullText : "";
    const whereClause = clauses.where ? `\n${clauses.where.fullText}` : "";
    const groupClause = clauses.groupBy ? `\n${clauses.groupBy.fullText}` : "";
    const havingClause = clauses.having ? `\n${clauses.having.fullText}` : "";
    const windowClause = clauses.window ? `\n${clauses.window.fullText}` : "";
    const orderClause = clauses.orderBy ? `\n${clauses.orderBy.fullText}` : "";
    const selectHead = `SELECT ${parsed.distinct ? `${parsed.distinct.text} ` : ""}${parsed.selectListText}`;
    const tailAfterFrom = fromClause ? `\n${fromClause}${whereClause}${groupClause}${havingClause}${windowClause}` : `${whereClause}${groupClause}${havingClause}${windowClause}`;

    const steps: ExecutionStepInfo[] = [];

    // ---------- 1º FROM (+ JOIN) ----------
    let fromCount = 1;
    if (clauses.from) {
      const countRes = await probe(`SELECT COUNT(*) ${fromClause}`);
      if (countRes === "aborted") return { kind: "aborted" };
      fromCount = countFromResult(countRes, 0);

      const previewSql = `SELECT * ${fromClause}\nLIMIT ${PREVIEW_LIMIT}`;
      const previewRes = await probe(previewSql);
      if (previewRes === "aborted") return { kind: "aborted" };

      const sourcesText = parsed.fromSources.map((s) => `\`${s}\``).join(", ");
      const explanation = parsed.hasJoin
        ? `Combina as linhas de ${sourcesText || "origem"} aplicando as condições do \`JOIN\`.`
        : parsed.fromSources.length > 1
          ? `Combina as linhas das tabelas ${sourcesText}.`
          : parsed.fromSources.length === 1
            ? `Lê as linhas de ${sourcesText}.`
            : "Lê os dados indicados no `FROM`.";

      steps.push({
        step: 1,
        writtenOrder: 2,
        clause: parsed.hasJoin ? "FROM / JOIN" : "FROM",
        used: true,
        code: clauses.from.fullText,
        badge: countLabel(fromCount, "linha", "linhas"),
        explanation,
        preview: previewRes ? toPreview(previewRes, previewSql, fromCount, "linha") : null
      });
    } else {
      steps.push({
        step: 1,
        writtenOrder: 2,
        clause: "FROM",
        used: false,
        code: null,
        badge: "sem tabela",
        explanation: "Não usado — a consulta calcula expressões direto, sem ler nenhuma tabela (1 linha virtual).",
        preview: null
      });
    }

    // ---------- 2º WHERE ----------
    let whereCount = fromCount;
    if (clauses.where) {
      const countSql = fromClause ? `SELECT COUNT(*) ${fromClause}${whereClause}` : `SELECT COUNT(*) FROM (SELECT 1${whereClause}) AS _neko_w`;
      const countRes = await probe(countSql);
      if (countRes === "aborted") return { kind: "aborted" };
      whereCount = countFromResult(countRes, 0);

      let wherePreview: StepPreview | null = null;
      if (fromClause) {
        const previewSql = `SELECT * ${fromClause}${whereClause}\nLIMIT ${PREVIEW_LIMIT}`;
        const previewRes = await probe(previewSql);
        if (previewRes === "aborted") return { kind: "aborted" };
        if (previewRes) wherePreview = toPreview(previewRes, previewSql, whereCount, "linha");
      }

      const discarded = Math.max(0, fromCount - whereCount);
      steps.push({
        step: 2,
        writtenOrder: 3,
        clause: "WHERE",
        used: true,
        code: clauses.where.fullText,
        badge: countLabel(whereCount, "linha", "linhas"),
        explanation:
          `Filtra linha por linha antes de agrupar ou projetar: mantém ${countLabel(whereCount, "linha", "linhas")} ` +
          `e descarta ${countLabel(discarded, "linha", "linhas")}. (Aqui apelidos do \`SELECT\` e funções como \`COUNT\` ainda não valem.)`,
        preview: wherePreview
      });
    } else {
      steps.push({
        step: 2,
        writtenOrder: 3,
        clause: "WHERE",
        used: false,
        code: null,
        badge: clauses.from ? countLabel(whereCount, "linha", "linhas") : "sem filtro",
        explanation: clauses.from
          ? `Não usado — nenhuma linha foi filtrada; ${countLabel(whereCount, "linha segue", "linhas seguem")} adiante.`
          : "Não usado — não há filtro de linhas individuais.",
        preview: null
      });
    }

    const groupExprs =
      clauses.groupBy && !parsed.hasGroupingSets && parsed.resolvedGroupByItems.length > 0
        ? parsed.resolvedGroupByItems.join(", ")
        : clauses.groupBy?.bodyText ?? "";
    const resolvedGroupClause = clauses.groupBy ? `\nGROUP BY ${groupExprs}` : "";

    // ---------- 3º GROUP BY ----------
    const implicitSingleGroup = !clauses.groupBy && (parsed.hasAggregateInSelect || Boolean(clauses.having));
    let groupCount = implicitSingleGroup ? 1 : whereCount;
    if (clauses.groupBy) {
      const countRes = await probe(
        `SELECT COUNT(*) FROM (SELECT 1 ${fromClause}${whereClause}${resolvedGroupClause}) AS _neko_g`
      );
      if (countRes === "aborted") return { kind: "aborted" };
      groupCount = countFromResult(countRes, 0);

      let groupPreview: StepPreview | null = null;
      if (!parsed.hasGroupingSets && parsed.resolvedGroupByItems.length > 0 && fromClause) {
        const previewSql =
          `SELECT ${parsed.resolvedGroupByItems.join(", ")}, COUNT(*) AS "linhas no grupo"\n` +
          `${fromClause}${whereClause}${resolvedGroupClause}\nLIMIT ${PREVIEW_LIMIT}`;
        const previewRes = await probe(previewSql);
        if (previewRes === "aborted") return { kind: "aborted" };
        if (previewRes) groupPreview = toPreview(previewRes, previewSql, groupCount, "grupo");
      }

      steps.push({
        step: 3,
        writtenOrder: 4,
        clause: "GROUP BY",
        used: true,
        code: clauses.groupBy.fullText,
        badge: countLabel(groupCount, "grupo", "grupos"),
        explanation: `Agrupa as ${countLabel(whereCount, "linha", "linhas")} em ${countLabel(groupCount, "grupo", "grupos")} conforme \`${clauses.groupBy.bodyText}\`.`,
        preview: groupPreview
      });
    } else {
      steps.push({
        step: 3,
        writtenOrder: 4,
        clause: "GROUP BY",
        used: false,
        code: null,
        badge: implicitSingleGroup
          ? "1 grupo"
          : clauses.from
            ? countLabel(whereCount, "linha", "linhas")
            : "sem grupos",
        explanation: implicitSingleGroup
          ? "Não usado — como há agregação sem `GROUP BY`, todas as linhas são reunidas em 1 único grupo."
          : "Não usado — as linhas continuam individuais, sem agrupamento.",
        preview: null
      });
    }

    // ---------- 4º HAVING ----------
    const isGrouped = Boolean(clauses.groupBy) || implicitSingleGroup;
    let havingCount = groupCount;
    if (clauses.having) {
      const baseFrom = fromClause ? ` ${fromClause}` : "";
      const countRes = await probe(
        `SELECT COUNT(*) FROM (SELECT 1${baseFrom}${whereClause}${resolvedGroupClause}${havingClause}) AS _neko_h`
      );
      if (countRes === "aborted") return { kind: "aborted" };
      havingCount = countFromResult(countRes, 0);

      let havingPreview: StepPreview | null = null;
      if (fromClause) {
        const groupCols =
          clauses.groupBy && !parsed.hasGroupingSets && parsed.resolvedGroupByItems.length > 0
            ? `${parsed.resolvedGroupByItems.join(", ")}, `
            : "";
        const previewSql =
          `SELECT ${groupCols}COUNT(*) AS "linhas no grupo"\n` +
          `${fromClause}${whereClause}${resolvedGroupClause}${havingClause}\nLIMIT ${PREVIEW_LIMIT}`;
        const previewRes = await probe(previewSql);
        if (previewRes === "aborted") return { kind: "aborted" };
        if (previewRes) havingPreview = toPreview(previewRes, previewSql, havingCount, "grupo");
      }

      const discardedGroups = Math.max(0, groupCount - havingCount);
      steps.push({
        step: 4,
        writtenOrder: 5,
        clause: "HAVING",
        used: true,
        code: clauses.having.fullText,
        badge: countLabel(havingCount, "grupo", "grupos"),
        explanation:
          `Filtra os grupos já formados: mantém ${countLabel(havingCount, "grupo", "grupos")} ` +
          `e descarta ${countLabel(discardedGroups, "grupo", "grupos")}. (Funções como \`COUNT\` e \`SUM\` funcionam aqui, mas apelidos do \`SELECT\` ainda não.)`,
        preview: havingPreview
      });
    } else {
      steps.push({
        step: 4,
        writtenOrder: 5,
        clause: "HAVING",
        used: false,
        code: null,
        badge: isGrouped
          ? countLabel(havingCount, "grupo", "grupos")
          : clauses.from
            ? countLabel(havingCount, "linha", "linhas")
            : "sem filtro",
        explanation: isGrouped
          ? `Não usado — todos os ${countLabel(havingCount, "grupo seguem", "grupos seguem")} para o \`SELECT\`.`
          : "Não usado — não há filtro sobre grupos.",
        preview: null
      });
    }

    // ---------- 5º SELECT (+ DISTINCT) ----------
    const step5BaseSql = `${selectHead}${tailAfterFrom}`;
    let step5Count = finalResult.count;
    let step5PreviewRes: ResultSet | null = null;

    if (!clauses.orderBy && !clauses.limit) {
      step5PreviewRes = finalResult;
      step5Count = finalResult.count;
    } else {
      const previewSql = `${step5BaseSql}\nLIMIT ${PREVIEW_LIMIT}`;
      const previewRes = await probe(previewSql);
      if (previewRes === "aborted") return { kind: "aborted" };
      step5PreviewRes = previewRes;

      if (clauses.limit) {
        const countRes = await probe(`SELECT COUNT(*) FROM (${step5BaseSql}) AS _neko_s`);
        if (countRes === "aborted") return { kind: "aborted" };
        if (countRes) {
          step5Count = countFromResult(countRes, havingCount);
        } else {
          // Colunas de saída com o mesmo nome não entram em FROM (...): conta direto pelo resultado
          const directRes = await probe(step5BaseSql);
          if (directRes === "aborted") return { kind: "aborted" };
          step5Count = directRes ? directRes.count : havingCount;
        }
      }
    }

    let preDistinctCount = havingCount;
    if (parsed.distinct) {
      const noDistinctSql = `SELECT ${parsed.selectListText}${tailAfterFrom}`;
      const preRes = await probe(`SELECT COUNT(*) FROM (${noDistinctSql}) AS _neko_pre_d`);
      if (preRes === "aborted") return { kind: "aborted" };
      if (preRes) preDistinctCount = countFromResult(preRes, havingCount);
    }

    const colCount = step5PreviewRes?.fields.length ?? finalResult.fields.length;
    const aliases = parsed.selectItems.filter((i) => i.aliasDisplay).map((i) => `\`${i.aliasDisplay!}\``);
    const aliasNote = aliases.length
      ? ` e cria ${aliases.length === 1 ? `o apelido ${aliases[0]}` : `os apelidos ${aliases.join(", ")}`} (que só passam a existir a partir daqui)`
      : "";
    const removedDuplicates = Math.max(0, preDistinctCount - step5Count);
    const distinctNote = parsed.distinct
      ? ` Em seguida, \`${parsed.distinct.text}\` remove ${countLabel(removedDuplicates, "linha repetida", "linhas repetidas")}.`
      : "";

    const step5PreviewSql = !clauses.orderBy && !clauses.limit ? step5BaseSql : `${step5BaseSql}\nLIMIT ${PREVIEW_LIMIT}`;
    steps.push({
      step: 5,
      writtenOrder: 1,
      clause: parsed.distinct ? `SELECT ${parsed.distinct.isOn ? "DISTINCT ON" : "DISTINCT"}` : "SELECT",
      used: true,
      code: clauses.select.fullText,
      badge: `${countLabel(step5Count, "linha", "linhas")} · ${countLabel(colCount, "coluna", "colunas")}`,
      explanation: `Calcula ${countLabel(colCount, "coluna", "colunas")} do resultado${aliasNote}.${distinctNote}`,
      preview: step5PreviewRes ? toPreview(step5PreviewRes, step5PreviewSql, step5Count, "linha") : null
    });

    // ---------- 6º ORDER BY ----------
    if (clauses.orderBy) {
      let orderPreviewRes: ResultSet | null = finalResult;
      let orderPreviewSql = `${step5BaseSql}${orderClause}`;
      if (clauses.limit) {
        orderPreviewSql = `${step5BaseSql}${orderClause}\nLIMIT ${PREVIEW_LIMIT}`;
        const previewRes = await probe(orderPreviewSql);
        if (previewRes === "aborted") return { kind: "aborted" };
        orderPreviewRes = previewRes;
      }

      const orderWords = new Set(
        clauses.orderBy.bodyTokens.map((t) =>
          t.kind === "quoted" ? t.text.slice(1, -1).replace(/""/g, '"') : t.text.toLowerCase()
        )
      );
      const usedAliases = parsed.selectItems
        .filter((it) => it.alias && (orderWords.has(it.alias) || orderWords.has(it.alias.toLowerCase())))
        .map((it) => `\`${it.aliasDisplay!}\``);
      const orderAliasNote = usedAliases.length
        ? ` Como o 5º passo já rodou, ${usedAliases.length === 1 ? `o apelido ${usedAliases[0]} já pode` : `os apelidos ${usedAliases.join(", ")} já podem`} ser usados aqui.`
        : "";

      steps.push({
        step: 6,
        writtenOrder: 6,
        clause: "ORDER BY",
        used: true,
        code: clauses.orderBy.fullText,
        badge: `${countLabel(step5Count, "linha ordenada", "linhas ordenadas")}`,
        explanation: `Ordena o resultado por \`${clauses.orderBy.bodyText}\`.${orderAliasNote}`,
        preview: orderPreviewRes ? toPreview(orderPreviewRes, orderPreviewSql, step5Count, "linha") : null
      });
    } else {
      steps.push({
        step: 6,
        writtenOrder: 6,
        clause: "ORDER BY",
        used: false,
        code: null,
        badge: countLabel(step5Count, "linha", "linhas"),
        explanation: "Não usado — sem `ORDER BY`, o banco entrega as linhas sem ordem garantida.",
        preview: null
      });
    }

    // ---------- 7º LIMIT / OFFSET ----------
    if (clauses.limit) {
      const kw = limitKeyword(clauses.limit.fullText);
      steps.push({
        step: 7,
        writtenOrder: 7,
        clause: kw,
        used: true,
        code: clauses.limit.fullText,
        badge: countLabel(finalResult.count, "linha final", "linhas finais"),
        explanation:
          `Recorta o resultado final com \`${clauses.limit.fullText}\`, entregando ` +
          `${countLabel(finalResult.count, "linha", "linhas")} de ${countLabel(step5Count, "disponível", "disponíveis")}.`,
        preview: toPreview(finalResult, parsed.sql, finalResult.count, "linha")
      });
    } else {
      steps.push({
        step: 7,
        writtenOrder: 7,
        clause: "LIMIT",
        used: false,
        code: null,
        badge: countLabel(finalResult.count, "linha final", "linhas finais"),
        explanation: `Não usado — entrega todas as ${countLabel(finalResult.count, "linha resultante", "linhas resultantes")}.`,
        preview: null
      });
    }

    return {
      kind: "steps",
      plan: {
        sql: parsed.sql,
        writtenOrder: buildWrittenOrder(parsed),
        steps
      }
    };
  } finally {
    if (!aborted) await runner(closeCmd);
  }
}
