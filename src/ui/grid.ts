import type { Cell, TableDiff } from "../engine/types";
import type { Names } from "../model/names";
import { h } from "./dom";

const cell = (value: Cell) =>
  value === null
    ? h("span", { class: "null" }, "NULL")
    : value === ""
      ? h("span", { class: "null" }, "(texto vazio)")
      : value;

const isNumber = (value: Cell) => value !== null && /^-?\d+(\.\d+)?$/.test(value);

function table(label: string, fields: (string | Node)[], body: HTMLElement[]): HTMLElement {
  return h(
    "div",
    { class: "grid", tabindex: 0, role: "region", "aria-label": label },
    h(
      "table",
      {},
      h("thead", {}, h("tr", {}, ...fields.map((f) => h("th", { scope: "col" }, f)))),
      h("tbody", {}, ...body)
    )
  );
}

export function dataGrid(label: string, fields: string[], rows: Cell[][]): HTMLElement {
  return table(
    label,
    fields,
    rows.map((row) => h("tr", {}, ...row.map((value) => h("td", { class: isNumber(value) && "num" }, cell(value)))))
  );
}

const DIFF_LIMIT = 100;

/** Mostra cada linha inserida, alterada ou excluída, com símbolo e texto além da cor. */
export function diffGrid(diff: TableDiff, names: Names): HTMLElement {
  const plainRow = (kind: string, label: string, row: Cell[]) =>
    h("tr", { class: kind }, h("th", { scope: "row" }, label), ...row.map((value) => h("td", {}, cell(value))));
  const body = [
    ...diff.inserted.map((row) => plainRow("inserted", "+ inserida", row)),
    ...diff.updated.map(({ before, after }) =>
      h(
        "tr",
        { class: "updated" },
        h("th", { scope: "row" }, "~ alterada"),
        ...after.map((value, i) =>
          value === before[i]
            ? h("td", {}, cell(value))
            : h("td", { class: "changed" }, h("del", {}, cell(before[i])), " → ", h("ins", {}, cell(value)))
        )
      )
    ),
    ...diff.deleted.map((row) => plainRow("deleted", "− excluída", row))
  ];
  const name = names.show(diff.table);
  return h(
    "div",
    {},
    h("h3", {}, name),
    table(`Mudanças em ${name}`, ["O que mudou", ...diff.columns.map((c) => names.show(c))], body.slice(0, DIFF_LIMIT)),
    body.length > DIFF_LIMIT && h("p", { class: "muted" }, `Mostrando ${DIFF_LIMIT} de ${body.length} linhas alteradas.`)
  );
}
