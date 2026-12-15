import type { ColumnInfo, SchemaInfo, TableInfo } from "../engine/types";
import { shortType } from "../model/from-schema";
import { h } from "./dom";

function columnItem(column: ColumnInfo, table: TableInfo): HTMLElement {
  const target = table.foreignKeys.find((fk) => fk.columns.includes(column.name))?.refTable;
  return h(
    "li",
    {},
    h("span", { class: "column" }, column.name),
    column.isPk && h("abbr", { class: "badge pk", title: "Chave primária" }, "PK"),
    column.isFk && h("abbr", { class: "badge fk", title: `Chave estrangeira: aponta para ${target!}` }, "FK"),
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

  render(schema: SchemaInfo): void {
    const group = (title: string, tables: TableInfo[]) =>
      tables.length ? [h("h2", {}, title), ...tables.map((t) => this.tableItem(t))] : [];
    const tables = schema.tables.filter((t) => t.kind === "table");
    this.root.replaceChildren(
      ...(tables.length ? [] : [h("h2", {}, "Tabelas"), h("p", { class: "muted" }, "Este banco não tem tabelas.")]),
      ...group("Tabelas", tables),
      ...group("Views", schema.tables.filter((t) => t.kind !== "table"))
    );
  }

  private tableItem(table: TableInfo): HTMLElement {
    const name = table.name;
    const details = h(
      "details",
      { open: this.open.has(table.name) },
      h("summary", {}, name),
      h("ul", {}, ...table.columns.map((c) => columnItem(c, table)))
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
