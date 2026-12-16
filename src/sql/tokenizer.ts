export interface Token {
  kind: "word" | "quoted" | "string" | "symbol";
  text: string;
  start: number;
  end: number;
}

export interface Statement {
  text: string;
  start: number;
  tokens: Token[];
}

export interface WholeTableWarning {
  operation: "UPDATE" | "DELETE";
  table: string;
}

/** Divide o SQL em tokens, ignorando espaços e comentários. Tolera texto incompleto. */
export function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const add = (kind: Token["kind"], end: number) => {
    tokens.push({ kind, text: sql.slice(i, end), start: i, end });
    i = end;
  };
  while (i < sql.length) {
    const rest = sql.slice(i, i + 2);
    const ch = sql[i];
    if (/\s/.test(ch)) i++;
    else if (rest === "--") {
      const end = sql.indexOf("\n", i);
      i = end < 0 ? sql.length : end;
    } else if (rest === "/*") {
      let depth = 1; // o Postgres aceita comentários aninhados
      i += 2;
      while (i < sql.length && depth > 0) {
        if (sql.startsWith("/*", i)) (depth++, (i += 2));
        else if (sql.startsWith("*/", i)) (depth--, (i += 2));
        else i++;
      }
    } else if (ch === "'" || ch === '"') {
      const prev = tokens.at(-1);
      const escapes = ch === "'" && prev?.end === i && /^e$/i.test(prev.text);
      add(ch === "'" ? "string" : "quoted", endOfQuoted(sql, i, ch, escapes));
    } else if (ch === "$") {
      const tag = /^\$(?:[A-Za-z_\u0080-\uffff][\w\u0080-\uffff]*)?\$/.exec(sql.slice(i, i + 80))?.[0];
      if (tag) {
        const close = sql.indexOf(tag, i + tag.length);
        add("string", close < 0 ? sql.length : close + tag.length);
      } else add("symbol", i + 1);
    } else {
      const word = /^[A-Za-z_\u0080-\uffff][\w$\u0080-\uffff]*/.exec(sql.slice(i, i + 200))?.[0];
      const number = /^[0-9]+([.][0-9]+)?/.exec(sql.slice(i, i + 200))?.[0];
      add(word ? "word" : "symbol", i + (word ?? number ?? ch).length);
    }
  }
  return tokens;
}

function endOfQuoted(sql: string, start: number, quote: string, escapes: boolean): number {
  for (let i = start + 1; i < sql.length; i++) {
    if (escapes && sql[i] === "\\") i++;
    else if (sql[i] === quote) {
      if (sql[i + 1] === quote) i++;
      else return i + 1;
    }
  }
  return sql.length;
}

export function splitStatements(sql: string): Statement[] {
  const statements: Statement[] = [];
  let tokens: Token[] = [];
  const flush = () => {
    if (!tokens.length) return;
    const start = tokens[0].start;
    statements.push({ text: sql.slice(start, tokens.at(-1)!.end), start, tokens });
    tokens = [];
  };
  for (const token of tokenize(sql)) {
    if (token.kind === "symbol" && token.text === ";") flush();
    else tokens.push(token);
  }
  flush();
  return statements;
}

/**
 * O comando onde está o cursor, como no DBeaver: vale do início do comando até o `;` dele.
 * Entre dois comandos, fica com o que está na mesma linha do cursor; numa linha só de
 * espaços ou comentários, com o comando anterior (o que acabou de ser escrito).
 */
export function statementAt(sql: string, pos: number): { sql: string; offset: number } | null {
  const ranges: { start: number; end: number; stop: number }[] = [];
  let first: Token | null = null;
  let last: Token | null = null;
  for (const token of tokenize(sql)) {
    if (token.kind === "symbol" && token.text === ";") {
      if (first && last) ranges.push({ start: first.start, end: last.end, stop: token.end });
      first = last = null;
    } else {
      first ??= token;
      last = token;
    }
  }
  if (first && last) ranges.push({ start: first.start, end: last.end, stop: last.end });
  if (!ranges.length) return null;

  const sameLine = (a: number, b: number) => !sql.slice(Math.min(a, b), Math.max(a, b)).includes("\n");
  let chosen = ranges.find((r) => r.start <= pos && pos <= r.stop);
  if (!chosen) {
    const before = ranges.filter((r) => r.stop < pos).at(-1);
    const after = ranges.find((r) => r.start > pos);
    if (before && sameLine(before.stop, pos)) chosen = before;
    else if (after && sameLine(pos, after.start)) chosen = after;
    else chosen = before ?? after!;
  }
  return { sql: sql.slice(chosen.start, chosen.end), offset: chosen.start };
}

const isWord = (token: Token | undefined, ...words: string[]) =>
  token?.kind === "word" && words.includes(token.text.toUpperCase());

/** Encontra UPDATE e DELETE sem WHERE próprio, inclusive dentro de WITH. */
export function findWholeTableWrites(sql: string): WholeTableWarning[] {
  const warnings: WholeTableWarning[] = [];
  for (const { tokens } of splitStatements(sql)) {
    tokens.forEach((token, at) => {
      const prev = tokens[at - 1];
      const startsCommand = !prev || (prev.kind === "symbol" && (prev.text === "(" || prev.text === ")"));
      if (!startsCommand || !isWord(token, "UPDATE", "DELETE")) return;
      const operation = token.text.toUpperCase() as WholeTableWarning["operation"];

      let depth = 0;
      for (const next of tokens.slice(at + 1)) {
        if (next.text === "(") depth++;
        else if (next.text === ")" && --depth < 0) break;
        else if (depth === 0 && isWord(next, "WHERE")) return;
      }

      let name = at + 1;
      while (isWord(tokens[name], "FROM", "ONLY")) name++;
      let table = tokens[name]?.text ?? "";
      while (tokens[name + 1]?.text === "." && tokens[name + 2]) {
        table += "." + tokens[name + 2].text;
        name += 2;
      }
      if (table) warnings.push({ operation, table });
    });
  }
  return warnings;
}

/** Há um COMMIT entre os comandos? Nesse caso, um erro posterior não desfaz tudo. */
export function hasCommit(sql: string): boolean {
  return splitStatements(sql).some(({ tokens }) => isWord(tokens[0], "COMMIT", "END"));
}
