import { tokenize } from "../sql/tokenizer";
import type { LogicalAST } from "./neko";

// Palavras que, em uma consulta, só são nomes se estiverem escritas igual ao modelo
const KEYWORDS = new Set(
  ("SELECT FROM WHERE JOIN LEFT RIGHT FULL INNER OUTER CROSS ON USING GROUP ORDER BY HAVING LIMIT OFFSET UNION ALL DISTINCT AS AND OR NOT " +
    "IN IS NULL LIKE BETWEEN EXISTS CASE WHEN THEN ELSE END ASC DESC WITH INSERT INTO VALUES CREATE REPLACE MATERIALIZED VIEW IF INTERVAL " +
    "DATE TIME TIMESTAMP TEXT INT INTEGER NUMERIC DECIMAL VARCHAR BOOLEAN YEAR MONTH DAY HOUR MINUTE SECOND FILTER OVER PARTITION").split(" ")
);

/**
 * O Neko Model escreve nomes sem aspas, e o Postgres os guardaria em minúsculas. Aqui eles recebem
 * aspas duplas para ficarem no banco exatamente como no modelo: Colaborador vira "Colaborador".
 */
export class ExactNames {
  private exact = new Set<string>();
  private byLower = new Map<string, string>();

  constructor(ast: LogicalAST) {
    for (const item of [...ast.tables, ...(ast.views ?? [])]) {
      for (const name of [item.id, ...item.columns.map((c) => c.name)]) {
        this.exact.add(name);
        if (!this.byLower.has(name.toLowerCase())) this.byLower.set(name.toLowerCase(), name);
      }
    }
  }

  /** Para o SQL gerado pelo Neko Model: tabelas primeiro, views no fim. */
  inDdl(ddl: string): string {
    const views = ddl.search(/^CREATE (?:OR REPLACE |MATERIALIZED )*VIEW /m);
    const tables = views < 0 ? ddl : ddl.slice(0, views);
    return tables.split("\n").map((line) => this.inTableLine(line)).join("\n") + (views < 0 ? "" : this.inQuery(ddl.slice(views)));
  }

  /** Nas views, a consulta vem do modelo e cita os nomes sem aspas. */
  private inQuery(sql: string): string {
    const tokens = tokenize(sql);
    return this.replaceWords(sql, (i) => {
      const { text, end } = tokens[i];
      const next = tokens[i + 1];
      const isFunction = next?.text === "(" && next.start === end; // COUNT(...), mas não INTO Pessoa (...)
      const isType = tokens[i - 1]?.text === ":";
      return !isFunction && !isType && (this.exact.has(text) || !KEYWORDS.has(text.toUpperCase()));
    });
  }

  private inTableLine(line: string): string {
    const tokens = tokenize(line);
    if (line.startsWith("CREATE TABLE ")) return this.replaceWords(line, (i) => tokens[i + 1]?.text === "(");
    if (line.startsWith("  CONSTRAINT ")) {
      let depth = 0;
      const inList = tokens.map((t) => (depth += t.text === "(" ? 1 : t.text === ")" ? -1 : 0) > 0);
      return this.replaceWords(line, (i) => inList[i] || tokens[i - 1]?.text === "REFERENCES");
    }
    return line.startsWith("  ") ? this.replaceWords(line, (i) => i === 0) : line; // coluna: o resto é o tipo
  }

  private replaceWords(sql: string, isName: (index: number) => boolean): string {
    let result = "";
    let from = 0;
    tokenize(sql).forEach((token, i) => {
      if (token.kind !== "word" || !isName(i)) return;
      const name = this.exact.has(token.text) ? token.text : this.byLower.get(token.text.toLowerCase());
      if (!name || !/[A-Z]/.test(name)) return;
      result += `${sql.slice(from, token.start)}"${name.replace(/"/g, '""')}"`;
      from = token.end;
    });
    return result + sql.slice(from);
  }
}
