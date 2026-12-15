import { splitStatements, type Token } from "./tokenizer";

export interface ClauseSlice {
  /** Trecho completo escrito pelo aluno, começando na palavra-chave da cláusula. */
  fullText: string;
  /** Conteúdo da cláusula depois da palavra-chave inicial. */
  bodyText: string;
  /** Índices no texto recebido por `parseSelectClauses`. */
  start: number;
  end: number;
  bodyTokens: Token[];
}

export interface SelectItem {
  text: string;
  expr: string;
  alias: string | null;
  aliasDisplay: string | null;
  aliasQuoted: boolean;
  explicitAlias: boolean;
}

export interface DistinctInfo {
  /** `DISTINCT` ou `DISTINCT ON (...)`, como escrito na consulta. */
  text: string;
  isOn: boolean;
}

export interface ParsedSelect {
  sql: string;
  statementStart: number;
  distinct: DistinctInfo | null;
  /** Lista de expressões do SELECT sem a palavra `SELECT` nem `DISTINCT`. */
  selectListText: string;
  selectItems: SelectItem[];
  fromSources: string[];
  hasJoin: boolean;
  hasAggregateInSelect: boolean;
  groupByItems: string[];
  /** Expressões do GROUP BY com posições numéricas (`GROUP BY 1`) trocadas pela expressão do SELECT. */
  resolvedGroupByItems: string[];
  hasGroupingSets: boolean;
  clauses: {
    select: ClauseSlice;
    from: ClauseSlice | null;
    where: ClauseSlice | null;
    groupBy: ClauseSlice | null;
    having: ClauseSlice | null;
    window: ClauseSlice | null;
    orderBy: ClauseSlice | null;
    limit: ClauseSlice | null;
  };
}

export type ParseSelectOutcome =
  | { ok: true; value: ParsedSelect }
  | {
      ok: false;
      reason: "empty" | "multiple" | "with" | "not-select" | "set-op" | "into" | "locking";
      title: string;
      text: string;
    };

type ClauseKey = keyof ParsedSelect["clauses"];

const isWord = (token: Token | undefined, ...words: string[]) =>
  Boolean(token && token.kind === "word" && words.includes(token.text.toUpperCase()));

const unquote = (token: Token) =>
  token.kind === "quoted" ? token.text.slice(1, -1).replace(/""/g, '"') : token.text;

const AGGREGATES = new Set([
  "COUNT",
  "SUM",
  "AVG",
  "MIN",
  "MAX",
  "STRING_AGG",
  "ARRAY_AGG",
  "JSON_AGG",
  "JSONB_AGG",
  "BOOL_AND",
  "BOOL_OR"
]);

const NON_ALIAS_WORDS = new Set([
  "END",
  "NULL",
  "TRUE",
  "FALSE",
  "UNKNOWN",
  "ELSE",
  "AND",
  "OR",
  "NOT",
  "IS",
  "IN",
  "LIKE",
  "ILIKE",
  "SIMILAR",
  "BETWEEN",
  "CASE",
  "WHEN",
  "THEN",
  "ASC",
  "DESC",
  "NULLS",
  "FIRST",
  "LAST",
  "COLLATE"
]);

/** Analisa um único comando SELECT direto e separa suas 7 cláusulas no nível zero de parênteses. */
export function parseSelectClauses(sql: string): ParseSelectOutcome {
  const statements = splitStatements(sql);
  if (statements.length === 0) {
    return {
      ok: false,
      reason: "empty",
      title: "Não há consulta para analisar",
      text: "Escreva um comando SELECT no editor (ou selecione um trecho) e clique em Passo a passo."
    };
  }
  if (statements.length > 1) {
    return {
      ok: false,
      reason: "multiple",
      title: "Selecione apenas um SELECT",
      text: "Há mais de um comando no editor. Selecione só o SELECT que você quer analisar e clique em Passo a passo."
    };
  }

  const [statement] = statements;
  const { tokens } = statement;
  const first = tokens[0];

  if (isWord(first, "WITH")) {
    return {
      ok: false,
      reason: "with",
      title: "Consultas com WITH não têm passo a passo",
      text: "O passo a passo mostra as 7 etapas de um SELECT direto. Se quiser, selecione apenas o SELECT interno para analisá-lo."
    };
  }
  if (!isWord(first, "SELECT")) {
    const word = first?.text.toUpperCase() ?? "este comando";
    return {
      ok: false,
      reason: "not-select",
      title: "O passo a passo é para consultas SELECT",
      text: `Este comando começa com ${word}. Escreva ou selecione um SELECT para ver a ordem lógica das 7 etapas.`
    };
  }

  interface Marker {
    key: ClauseKey;
    tokenIndex: number;
    kwTokens: number;
  }

  const markers: Marker[] = [{ key: "select", tokenIndex: 0, kwTokens: 1 }];
  let seenFrom = false;
  let seenLimit = false;
  let depth = 0;

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.kind === "symbol" && tok.text === "(") {
      depth++;
      continue;
    }
    if (tok.kind === "symbol" && tok.text === ")") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0) continue;

    if (isWord(tok, "UNION", "INTERSECT", "EXCEPT")) {
      return {
        ok: false,
        reason: "set-op",
        title: "Analise um SELECT por vez",
        text: `Esta consulta combina resultados com ${tok.text.toUpperCase()}. Selecione apenas um dos SELECT para ver o passo a passo dele.`
      };
    }
    if (!seenFrom && isWord(tok, "INTO")) {
      return {
        ok: false,
        reason: "into",
        title: "SELECT INTO cria uma tabela",
        text: "O passo a passo analisa apenas consultas de leitura, sem a cláusula INTO."
      };
    }
    if (isWord(tok, "FOR") && isWord(tokens[i + 1], "UPDATE", "NO", "SHARE", "KEY")) {
      return {
        ok: false,
        reason: "locking",
        title: "Consulta com bloqueio de linhas",
        text: "Remova a cláusula FOR UPDATE/SHARE para ver o passo a passo."
      };
    }

    // `a IS [NOT] DISTINCT FROM b` tem a palavra FROM fora de parênteses, mas não inicia a cláusula FROM
    if (isWord(tok, "FROM") && !isWord(tokens[i - 1], "DISTINCT") && !seenFrom) {
      seenFrom = true;
      markers.push({ key: "from", tokenIndex: i, kwTokens: 1 });
    } else if (isWord(tok, "WHERE")) {
      markers.push({ key: "where", tokenIndex: i, kwTokens: 1 });
    } else if (isWord(tok, "GROUP") && isWord(tokens[i + 1], "BY")) {
      markers.push({ key: "groupBy", tokenIndex: i, kwTokens: 2 });
      i++;
    } else if (isWord(tok, "HAVING")) {
      markers.push({ key: "having", tokenIndex: i, kwTokens: 1 });
    } else if (isWord(tok, "WINDOW")) {
      markers.push({ key: "window", tokenIndex: i, kwTokens: 1 });
    } else if (isWord(tok, "ORDER") && isWord(tokens[i + 1], "BY")) {
      markers.push({ key: "orderBy", tokenIndex: i, kwTokens: 2 });
      i++;
    } else if (!seenLimit && isWord(tok, "LIMIT", "OFFSET", "FETCH")) {
      seenLimit = true;
      markers.push({ key: "limit", tokenIndex: i, kwTokens: 1 });
    }
  }

  const clauses: ParsedSelect["clauses"] = {
    select: null as unknown as ClauseSlice,
    from: null,
    where: null,
    groupBy: null,
    having: null,
    window: null,
    orderBy: null,
    limit: null
  };

  markers.forEach((marker, idx) => {
    const nextTokenIdx = markers[idx + 1]?.tokenIndex ?? tokens.length;
    const firstTok = tokens[marker.tokenIndex];
    const lastTok = tokens[nextTokenIdx - 1];
    const bodyStartIdx = marker.tokenIndex + marker.kwTokens;
    const bodyTokens = tokens.slice(bodyStartIdx, nextTokenIdx);
    const bodyText = bodyTokens.length ? sql.slice(bodyTokens[0].start, bodyTokens.at(-1)!.end).trim() : "";
    clauses[marker.key] = {
      fullText: sql.slice(firstTok.start, lastTok.end).trim(),
      bodyText,
      start: firstTok.start,
      end: lastTok.end,
      bodyTokens
    };
  });

  const { distinct, listTokens, listText } = extractDistinctAndList(sql, clauses.select.bodyTokens);
  const selectItems = splitTopLevelCommas(listTokens).map((item) => parseSelectItem(sql, item));
  const { sources: fromSources, hasJoin } = clauses.from ? inspectFrom(clauses.from.bodyTokens) : { sources: [], hasJoin: false };
  const hasAggregateInSelect = listTokens.some(
    (tok, idx) => tok.kind === "word" && AGGREGATES.has(tok.text.toUpperCase()) && tokens_hasCallParen(listTokens, idx)
  );

  const rawGroupItems = clauses.groupBy ? splitTopLevelCommas(clauses.groupBy.bodyTokens) : [];
  const groupByItems = rawGroupItems.map((t) => sliceTokens(sql, t));
  const hasGroupingSets = Boolean(
    clauses.groupBy?.bodyTokens.some((tok) => isWord(tok, "ROLLUP", "CUBE", "GROUPING"))
  );
  const resolvedGroupByItems = rawGroupItems.map((itemTokens) => {
    if (itemTokens.length === 1 && /^[1-9]\d*$/.test(itemTokens[0].text)) {
      const pos = Number(itemTokens[0].text);
      if (pos >= 1 && pos <= selectItems.length) return selectItems[pos - 1].expr;
    }
    return sliceTokens(sql, itemTokens);
  });

  return {
    ok: true,
    value: {
      sql: statement.text,
      statementStart: statement.start,
      distinct,
      selectListText: listText,
      selectItems,
      fromSources,
      hasJoin,
      hasAggregateInSelect,
      groupByItems,
      resolvedGroupByItems,
      hasGroupingSets,
      clauses
    }
  };
}

function tokens_hasCallParen(tokens: Token[], index: number): boolean {
  if (tokens[index + 1]?.kind !== "symbol" || tokens[index + 1]?.text !== "(") return false;
  // Se houver `OVER` depois dos parênteses (ou de um `FILTER (...)`), é função de janela, não agregação de grupo
  let end = closeParenIndex(tokens, index + 1);
  if (end < 0) return true;
  if (isWord(tokens[end + 1], "FILTER") && tokens[end + 2]?.text === "(") {
    end = closeParenIndex(tokens, end + 2);
    if (end < 0) return true;
  }
  return !isWord(tokens[end + 1], "OVER");
}

function closeParenIndex(tokens: Token[], openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < tokens.length; i++) {
    if (tokens[i].kind === "symbol" && tokens[i].text === "(") depth++;
    else if (tokens[i].kind === "symbol" && tokens[i].text === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function sliceTokens(sql: string, tokens: Token[]): string {
  return tokens.length ? sql.slice(tokens[0].start, tokens.at(-1)!.end).trim() : "";
}

function splitTopLevelCommas(tokens: Token[]): Token[][] {
  const groups: Token[][] = [];
  let current: Token[] = [];
  let depth = 0;
  for (const tok of tokens) {
    if (tok.kind === "symbol" && tok.text === "(") depth++;
    else if (tok.kind === "symbol" && tok.text === ")") depth = Math.max(0, depth - 1);
    if (depth === 0 && tok.kind === "symbol" && tok.text === ",") {
      if (current.length) groups.push(current);
      current = [];
    } else {
      current.push(tok);
    }
  }
  if (current.length) groups.push(current);
  return groups;
}

function extractDistinctAndList(
  sql: string,
  bodyTokens: Token[]
): { distinct: DistinctInfo | null; listTokens: Token[]; listText: string } {
  if (!bodyTokens.length) return { distinct: null, listTokens: [], listText: "" };
  if (isWord(bodyTokens[0], "ALL")) {
    const rest = bodyTokens.slice(1);
    return { distinct: null, listTokens: rest, listText: sliceTokens(sql, rest) };
  }
  if (!isWord(bodyTokens[0], "DISTINCT")) {
    return { distinct: null, listTokens: bodyTokens, listText: sliceTokens(sql, bodyTokens) };
  }

  let endIdx = 0;
  let isOn = false;
  if (isWord(bodyTokens[1], "ON") && bodyTokens[2]?.kind === "symbol" && bodyTokens[2].text === "(") {
    isOn = true;
    let depth = 0;
    for (let i = 2; i < bodyTokens.length; i++) {
      if (bodyTokens[i].kind === "symbol" && bodyTokens[i].text === "(") depth++;
      else if (bodyTokens[i].kind === "symbol" && bodyTokens[i].text === ")") {
        depth--;
        if (depth === 0) {
          endIdx = i;
          break;
        }
      }
    }
  }
  const distinctTokens = bodyTokens.slice(0, endIdx + 1);
  const listTokens = bodyTokens.slice(endIdx + 1);
  return {
    distinct: { text: sliceTokens(sql, distinctTokens), isOn },
    listTokens,
    listText: sliceTokens(sql, listTokens)
  };
}

function parseSelectItem(sql: string, itemTokens: Token[]): SelectItem {
  const text = sliceTokens(sql, itemTokens);
  if (itemTokens.length === 0) {
    return { text: "", expr: "", alias: null, aliasDisplay: null, aliasQuoted: false, explicitAlias: false };
  }

  // Procura `AS <ident>` no nível zero de parênteses, no fim do item
  let depth = 0;
  let lastAs = -1;
  for (let i = 0; i < itemTokens.length; i++) {
    const tok = itemTokens[i];
    if (tok.kind === "symbol" && tok.text === "(") depth++;
    else if (tok.kind === "symbol" && tok.text === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && isWord(tok, "AS") && i === itemTokens.length - 2) lastAs = i;
  }

  const last = itemTokens.at(-1)!;
  const isIdent = last.kind === "word" || last.kind === "quoted";

  if (lastAs > 0 && isIdent) {
    const expr = sliceTokens(sql, itemTokens.slice(0, lastAs));
    return {
      text,
      expr,
      alias: unquote(last),
      aliasDisplay: last.text,
      aliasQuoted: last.kind === "quoted",
      explicitAlias: true
    };
  }

  // Apelido implícito (`COUNT(*) total` ou `c.nome cliente`), evitando operadores e palavras-chave finais
  if (itemTokens.length >= 2 && isIdent && (last.kind === "quoted" || !NON_ALIAS_WORDS.has(last.text.toUpperCase()))) {
    const prev = itemTokens[itemTokens.length - 2];
    const canPrecedeImplicitAlias =
      (prev.kind === "symbol" && prev.text === ")") ||
      prev.kind === "word" ||
      prev.kind === "quoted" ||
      prev.kind === "string" ||
      (prev.kind === "symbol" && /^[0-9]/.test(prev.text));
    const prevIsKeyword = prev.kind === "word" && NON_ALIAS_WORDS.has(prev.text.toUpperCase());
    if (canPrecedeImplicitAlias && !prevIsKeyword) {
      const expr = sliceTokens(sql, itemTokens.slice(0, -1));
      return {
        text,
        expr,
        alias: unquote(last),
        aliasDisplay: last.text,
        aliasQuoted: last.kind === "quoted",
        explicitAlias: false
      };
    }
  }

  return { text, expr: text, alias: null, aliasDisplay: null, aliasQuoted: false, explicitAlias: false };
}

function inspectFrom(bodyTokens: Token[]): { sources: string[]; hasJoin: boolean } {
  const sources: string[] = [];
  let hasJoin = false;
  let depth = 0;
  let expectSource = true;

  for (let i = 0; i < bodyTokens.length; i++) {
    const tok = bodyTokens[i];
    if (tok.kind === "symbol" && tok.text === "(") {
      if (depth === 0 && expectSource) expectSource = false;
      depth++;
      continue;
    }
    if (tok.kind === "symbol" && tok.text === ")") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0) continue;

    if (tok.kind === "symbol" && tok.text === ",") {
      expectSource = true;
      continue;
    }
    if (isWord(tok, "JOIN")) {
      hasJoin = true;
      expectSource = true;
      continue;
    }
    if (isWord(tok, "ONLY", "LATERAL")) continue;

    if (expectSource && (tok.kind === "word" || tok.kind === "quoted")) {
      let name = unquote(tok);
      if (bodyTokens[i + 1]?.text === "." && (bodyTokens[i + 2]?.kind === "word" || bodyTokens[i + 2]?.kind === "quoted")) {
        name = unquote(bodyTokens[i + 2]);
        i += 2;
      }
      if (!sources.includes(name)) sources.push(name);
      expectSource = false;
    }
  }

  return { sources, hasJoin };
}

export interface PrematureAliasMatch {
  clauseName: string;
  stepNumber: 1 | 2 | 3 | 4;
  aliasDisplay: string;
  expr: string;
}

/**
 * Confere se um erro de coluna inexistente (`42703`) aconteceu porque o aluno usou,
 * em FROM/JOIN, WHERE, GROUP BY ou HAVING, um apelido definido na lista do SELECT.
 */
export function findPrematureSelectAlias(
  sql: string,
  tokenStart: number,
  column: string,
  quoted: boolean
): PrematureAliasMatch | null {
  const statement = splitStatements(sql).find(
    (s) => s.start <= tokenStart && tokenStart <= (s.tokens.at(-1)?.end ?? s.start)
  );
  if (!statement) return null;

  const parsed = parseSelectClauses(statement.text);
  if (!parsed.ok) return null;

  const offset = tokenStart - statement.start;
  const { clauses, selectItems } = parsed.value;
  const earlyClauses: { slice: ClauseSlice | null; clauseName: string; stepNumber: 1 | 2 | 3 | 4 }[] = [
    { slice: clauses.from, clauseName: "FROM / JOIN", stepNumber: 1 },
    { slice: clauses.where, clauseName: "WHERE", stepNumber: 2 },
    { slice: clauses.groupBy, clauseName: "GROUP BY", stepNumber: 3 },
    { slice: clauses.having, clauseName: "HAVING", stepNumber: 4 }
  ];
  const hit = earlyClauses.find(({ slice }) => slice && slice.start <= offset && offset < slice.end);
  if (!hit) return null;

  const item = selectItems.find((it) => {
    if (!it.alias) return false;
    if (quoted) return it.alias === column;
    return (!it.aliasQuoted || it.alias === it.alias.toLowerCase()) && it.alias.toLowerCase() === column.toLowerCase();
  });
  if (!item?.aliasDisplay) return null;

  return {
    clauseName: hit.clauseName,
    stepNumber: hit.stepNumber,
    aliasDisplay: item.aliasDisplay,
    expr: item.expr
  };
}
