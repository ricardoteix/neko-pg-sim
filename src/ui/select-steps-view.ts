import type { ExecutionStepInfo, SelectStepsPlan, WrittenClauseSlot } from "../sql/select-steps";
import { h, withCode } from "./dom";
import { dataGrid } from "./grid";

function writtenRow(slot: WrittenClauseSlot): HTMLElement {
  return h(
    "li",
    { class: `written-slot ${slot.used ? "used" : "unused"}` },
    h(
      "span",
      { class: "step-num", title: `Avaliado no ${slot.executionStep}º passo` },
      `${slot.executionStep}º`
    ),
    slot.used
      ? h("code", { class: "written-code" }, slot.code!)
      : h("span", { class: "written-unused" }, h("code", {}, slot.keyword), " — não usado nesta consulta")
  );
}

function stepHeader(step: ExecutionStepInfo, expandable: boolean): HTMLElement[] {
  return [
    h(
      "span",
      { class: "step-top" },
      h("span", { class: "step-num" }, `${step.step}º`),
      h("strong", { class: "step-clause" }, step.clause),
      h("span", { class: "step-badge" }, step.badge),
      expandable && h("span", { class: "step-action" }, "Ver dados")
    ),
    h("span", { class: "step-desc" }, ...withCode(step.explanation))
  ];
}

function executionItem(step: ExecutionStepInfo): HTMLElement {
  if (!step.used || !step.preview) {
    return h(
      "li",
      { class: `step-card ${step.used ? "used" : "unused"}` },
      h("div", { class: "step-head" }, ...stepHeader(step, false))
    );
  }

  const { preview } = step;
  return h(
    "li",
    { class: "step-card used" },
    h(
      "details",
      {},
      h("summary", { class: "step-head" }, ...stepHeader(step, true)),
      h(
        "div",
        { class: "step-preview" },
        step.code && h("pre", { class: "query" }, step.code),
        h("p", { class: "muted" }, preview.caption),
        preview.fields.length > 0 && dataGrid(`Prévia do ${step.step}º passo (${step.clause})`, preview.fields, preview.rows)
      )
    )
  );
}

/** Renderiza a comparação entre a ordem escrita (5·1·2·3·4·6·7) e as 7 etapas de avaliação do SELECT. */
export function renderSelectSteps(plan: SelectStepsPlan): HTMLElement {
  return h(
    "div",
    { class: "select-steps" },
    h("h2", {}, "Ordem de execução do SELECT (5 · 1 · 2 · 3 · 4 · 6 · 7)"),
    h(
      "p",
      { class: "muted" },
      "No SQL escrevemos o SELECT primeiro, mas o banco começa buscando as tabelas no FROM e só calcula o SELECT no 5º passo."
    ),
    h(
      "section",
      { class: "steps-block", "aria-labelledby": "written-order-title" },
      h("h3", { id: "written-order-title" }, "Como o comando é escrito (5 → 1 → 2 → 3 → 4 → 6 → 7)"),
      h("ol", { class: "written-order" }, ...plan.writtenOrder.map(writtenRow))
    ),
    h(
      "section",
      { class: "steps-block", "aria-labelledby": "logical-order-title" },
      h("h3", { id: "logical-order-title" }, "Como o banco avalia (1º ao 7º passo)"),
      h("p", { class: "muted" }, "Abra qualquer etapa usada para espiar até 5 linhas de como os dados estão naquele ponto."),
      h("ol", { class: "exec-steps" }, ...plan.steps.map(executionItem))
    ),
    h(
      "p",
      { class: "muted step-note" },
      "Nota: esta é a ordem lógica da linguagem SQL, que define o resultado e o que vale em cada cláusula. Internamente, o otimizador do PostgreSQL pode usar atalhos mais rápidos desde que chegue exatamente ao mesmo resultado."
    )
  );
}
