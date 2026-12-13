import { MAX_ROWS } from "../engine/limits";
import type { DbError, ResultSet, RunOutcome, SchemaInfo } from "../engine/types";
import type { Explanation } from "../errors/translate";
import { chartToggle } from "./chart-view";
import { h, plural } from "./dom";
import { dataGrid, diffGrid } from "./grid";

export function message(kind: "info" | "error" | "success", title: string, ...text: string[]): HTMLElement {
  return h("div", { class: `message ${kind}` }, h("h3", {}, title), ...text.map((t) => h("p", {}, t)));
}

/** Monta o resultado de uma execução: erro explicado, uma seção por comando e o que mudou nas tabelas. */
export function renderOutcome(
  outcome: RunOutcome,
  explanation: Explanation | null,
  consequence: string
): HTMLElement {
  const root = h("div", { class: "outcome" });
  if (outcome.error && explanation) root.append(errorMessage(outcome.error, explanation, consequence));
  outcome.results.forEach((result, i) => {
    const position = outcome.results.length > 1 ? `${i + 1}. ` : "";
    root.append(resultSection(result, position, outcome.schema));
  });
  if (outcome.diffs.length) {
    root.append(
      h("section", { class: "diffs" }, h("h2", {}, "O que mudou"), ...outcome.diffs.map((d) => diffGrid(d)))
    );
  }
  return root;
}

function errorMessage(error: DbError, explanation: Explanation, consequence: string): HTMLElement {
  return h(
    "div",
    { class: "message error", role: "alert" },
    h("h3", {}, explanation.title),
    h("p", {}, explanation.text),
    h("p", { class: "tip" }, explanation.tip),
    h("p", { class: "muted" }, consequence),
    h(
      "details",
      { open: !explanation.known },
      h("summary", {}, "Mensagem original do PostgreSQL"),
      h("pre", {}, [`${error.code ?? "sem código"}: ${error.message}`, error.detail, error.hint].filter(Boolean).join("\n"))
    )
  );
}

const WRITES: Record<string, [string, string]> = {
  INSERT: ["linha inserida", "linhas inseridas"],
  UPDATE: ["linha alterada", "linhas alteradas"],
  DELETE: ["linha excluída", "linhas excluídas"],
  MERGE: ["linha afetada", "linhas afetadas"]
};

function resultSection(result: ResultSet, position: string, schema: SchemaInfo): HTMLElement {
  const command = result.command.split(" ")[0];
  const write = WRITES[command];
  const parts: string[] = [];
  if (write) parts.push(plural(result.count, ...write));
  else if (result.fields.length) parts.push(plural(result.count, "linha", "linhas"));
  else parts.push("executado");
  if (result.count > MAX_ROWS && result.rows.length) parts.push(`mostrando as primeiras ${MAX_ROWS}`);

  const name = `Resultado ${position || "do comando"}`;
  const grid = result.fields.length ? dataGrid(name, result.fields, result.rows) : null;
  const chart = grid && command === "SELECT" && result.rows.length ? chartToggle(name, result, schema, grid) : null;

  return h(
    "section",
    { class: "result" },
    h(
      "div",
      { class: "result-title" },
      h("p", {}, h("strong", {}, `${position}${result.command || "Comando"}`), ` · ${parts.join(", ")}`),
      chart?.toggle
    ),
    write && result.count === 0 && command !== "INSERT"
      ? h("p", { class: "muted" }, "Nenhuma linha atendeu à condição do WHERE.")
      : null,
    grid,
    chart?.view
  );
}
