import { drawChart } from "../chart/draw";
import { suggestChart, type Choice, type Option } from "../chart/suggest";
import type { ResultSet, SchemaInfo } from "../engine/types";
import { h, withCode } from "./dom";

/** Botões para alternar um resultado entre tabela e gráfico, e a área do gráfico. */
export function chartToggle(
  name: string,
  result: ResultSet,
  schema: SchemaInfo,
  grid: HTMLElement
): { toggle: HTMLElement; view: HTMLElement } {
  const view = h("div", { class: "chart", role: "region", "aria-label": `Gráfico: ${name}`, hidden: true });
  const show = (chart: boolean) => {
    if (chart && !view.childElementCount) fillChart(view, result, schema);
    grid.hidden = chart;
    view.hidden = !chart;
    tableButton.setAttribute("aria-pressed", String(!chart));
    chartButton.setAttribute("aria-pressed", String(chart));
  };
  const tableButton = h("button", { type: "button", class: "small", "aria-pressed": "true", click: () => show(false) }, "Tabela");
  const chartButton = h("button", { type: "button", class: "small", "aria-pressed": "false", click: () => show(true) }, "Gráfico");
  return { toggle: h("div", { class: "toggle", role: "group", "aria-label": "Ver resultado como" }, tableButton, chartButton), view };
}

function fillChart(view: HTMLElement, result: ResultSet, schema: SchemaInfo): void {
  const choice: Choice = {};
  const options = h("div", { class: "chart-options" });
  const text = h("div", { "aria-live": "polite" });
  const drawing = h("div");
  let width = 0;
  let suggestion = suggestChart(result, schema);

  const draw = () => drawing.replaceChildren(...(suggestion.chart && width ? [drawChart(suggestion.chart, width)] : []));

  const select = (label: string, key: keyof Choice, items: Option[]) => {
    if (items.length < 2) return null;
    const field = h(
      "select",
      {
        change: () => {
          choice[key] = field.value;
          update();
          options.querySelector<HTMLSelectElement>(`[name=${key}]`)?.focus();
        },
        name: key
      },
      ...items.map((o) => h("option", { value: o.value }, o.text))
    );
    field.value = suggestion.chosen[key] ?? "";
    return h("label", {}, label, field);
  };

  const update = () => {
    suggestion = suggestChart(result, schema, choice);
    const { chart, kinds, labels, measures, notes, tip } = suggestion;
    options.replaceChildren(
      ...[select("Tipo", "kind", kinds), select("Medida", "measure", measures), select("Rótulo", "label", labels)].filter((s) => s !== null)
    );
    options.hidden = !options.childElementCount;
    text.replaceChildren(
      chart
        ? h("p", {}, suggestion.text)
        : h("div", { class: "message info" }, h("h3", {}, "Sem gráfico para este resultado"), h("p", {}, suggestion.text), h("p", {}, ...withCode(tip))),
      ...notes.map((note) => h("p", { class: "muted" }, ...withCode(note)))
    );
    draw();
  };

  view.append(options, text, drawing);
  update();
  new ResizeObserver(([entry]) => {
    const next = Math.min(Math.floor(entry.contentRect.width), 704);
    if (!next || next === width) return;
    width = next;
    draw();
  }).observe(drawing);
}
