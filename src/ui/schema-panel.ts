import type { ColumnInfo, SchemaInfo, TableInfo } from "../engine/types";
import type { Names } from "../model/names";
import { h } from "./dom";

const SHORT_TYPES: [RegExp, string][] = [
  [/^character varying/, "varchar"],
  [/^character/, "char"],
  [/^timestamp(\(\d\))? without time zone/, "timestamp"],
  [/^timestamp(\(\d\))? with time zone/, "timestamptz"],
  [/^time(\(\d\))? without time zone/, "time"],
  [/^numeric/, "decimal"]
];
const shortType = (type: string) => SHORT_TYPES.reduce((t, [pattern, short]) => t.replace(pattern, short), type);

function columnItem(column: ColumnInfo, table: TableInfo, names: Names): HTMLElement {
  const target = table.foreignKeys.find((fk) => fk.columns.includes(column.name))?.refTable;
  return h(
    "li",
    {},
    h("span", { class: "column" }, names.show(column.name)),
    column.isPk && h("abbr", { class: "badge pk", title: "Chave primária" }, "PK"),
    column.isFk && h("abbr", { class: "badge fk", title: `Chave estrangeira: aponta para ${names.show(target!)}` }, "FK"),
    h("span", { class: "type" }, shortType(column.type)),
    column.notNull && !column.isPk && h("span", { class: "required" }, "obrigatório")
  );
}

/** Lista de tabelas e views. Mantém abertas as que o aluno já tinha aberto. */
export class SchemaPanel {
  private open = new Set<string>();

  constructor(
    private root: HTMLElement,
    private onShowData: (table: TableInfo) => void
  ) {}

  render(schema: SchemaInfo, names: Names): void {
    const group = (title: string, tables: TableInfo[]) =>
      tables.length ? [h("h2", {}, title), ...tables.map((t) => this.tableItem(t, names))] : [];
    const tables = schema.tables.filter((t) => t.kind === "table");
    this.root.replaceChildren(
      ...(tables.length ? [] : [h("h2", {}, "Tabelas"), h("p", { class: "muted" }, "Este banco não tem tabelas.")]),
      ...group("Tabelas", tables),
      ...group("Views", schema.tables.filter((t) => t.kind !== "table"))
    );
  }

  private tableItem(table: TableInfo, names: Names): HTMLElement {
    const name = names.show(table.name);
    const details = h(
      "details",
      { open: this.open.has(table.name) },
      h("summary", {}, name),
      h("ul", {}, ...table.columns.map((c) => columnItem(c, table, names)))
    );
    details.addEventListener("toggle", () => {
      if (details.open) this.open.add(table.name);
      else this.open.delete(table.name);
    });
    const button = h(
      "button",
      { type: "button", class: "small", "aria-label": `Ver dados de ${name}`, click: () => this.onShowData(table) },
      "Ver dados"
    );
    return h("div", { class: "table-item" }, details, button);
  }
}
