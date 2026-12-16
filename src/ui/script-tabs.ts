import { MAX_SCRIPTS, type ScriptItem } from "../store/session";
import { h } from "./dom";

export interface ScriptTabsCallbacks {
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRename: (id: string, newName: string) => void;
  onClose: (id: string) => void;
  onOpenFiles: (files: File[]) => void;
}

/** Barra de abas de scripts `.sql` abertos sobre o mesmo banco. */
export class ScriptTabs {
  readonly root: HTMLElement;
  private list = h("div", { class: "script-list" });
  private fileInput: HTMLInputElement;
  private addButton: HTMLButtonElement;
  private openButton: HTMLButtonElement;
  private items: ScriptItem[] = [];
  private activeId = "";
  private editingId: string | null = null;
  private busy = false;

  constructor(private callbacks: ScriptTabsCallbacks) {
    this.fileInput = h("input", {
      type: "file",
      accept: ".sql,.txt,text/plain",
      multiple: true,
      hidden: true,
      change: () => {
        const files = [...(this.fileInput.files ?? [])];
        this.fileInput.value = "";
        if (files.length) this.callbacks.onOpenFiles(files);
      }
    });
    this.addButton = h(
      "button",
      {
        type: "button",
        class: "small",
        click: () => this.callbacks.onAdd()
      },
      "+ Novo script"
    );
    this.openButton = h(
      "button",
      {
        type: "button",
        class: "small",
        title: "Abrir um ou mais arquivos .sql do computador em abas",
        click: () => this.fileInput.click()
      },
      "Abrir .sql"
    );
    this.root = h(
      "div",
      { class: "script-bar", role: "region", "aria-label": "Scripts SQL" },
      this.list,
      h("div", { class: "script-actions" }, this.addButton, this.openButton, this.fileInput)
    );
  }

  render(items: ScriptItem[], activeId: string, busy = this.busy): void {
    this.items = items;
    this.activeId = activeId;
    this.busy = busy;
    if (this.editingId && !items.some((i) => i.id === this.editingId)) this.editingId = null;

    const full = items.length >= MAX_SCRIPTS;
    const lockReason = busy ? "Espere a execução terminar." : full ? `Limite de ${MAX_SCRIPTS} scripts abertos atingido.` : "";
    this.addButton.disabled = busy || full;
    this.addButton.title = lockReason || "Criar um novo script SQL em branco";
    this.openButton.disabled = busy || full;
    this.openButton.title = lockReason || "Abrir um ou mais arquivos .sql do computador em abas";

    this.list.replaceChildren(...items.map((item) => this.renderTab(item)));
  }

  startRename(id: string): void {
    if (this.busy) return;
    this.editingId = id;
    this.render(this.items, this.activeId, this.busy);
    const input = this.list.querySelector<HTMLInputElement>("input.script-rename");
    if (input) {
      input.focus();
      const dot = input.value.toLowerCase().lastIndexOf(".sql");
      input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
    }
  }

  private renderTab(item: ScriptItem): HTMLElement {
    const active = item.id === this.activeId;
    if (this.editingId === item.id) {
      let finished = false;
      const input = h("input", {
        type: "text",
        class: "script-rename",
        "aria-label": "Nome do script",
        value: item.name
      });
      const finish = (commit: boolean) => {
        if (finished) return;
        finished = true;
        const nextName = input.value;
        this.editingId = null;
        if (commit) this.callbacks.onRename(item.id, nextName);
        else this.render(this.items, this.activeId, this.busy);
        this.focusTab(item.id);
      };
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finish(false);
        }
      });
      input.addEventListener("blur", () => finish(true));
      return h("div", { class: "script-tab active editing" }, input);
    }

    const selectButton = h(
      "button",
      {
        type: "button",
        class: "script-select",
        "data-script-id": item.id,
        "aria-pressed": String(active),
        title: active ? `${item.name} (duplo clique ou F2 para renomear)` : item.name,
        click: () => this.callbacks.onSelect(item.id),
        dblclick: () => this.startRename(item.id),
        keydown: (event) => this.onKey(event as KeyboardEvent, item.id)
      },
      item.name
    );

    const renameButton =
      active &&
      h(
        "button",
        {
          type: "button",
          class: "script-icon",
          disabled: this.busy,
          "aria-label": `Renomear ${item.name}`,
          title: "Renomear script (F2)",
          click: () => this.startRename(item.id)
        },
        "✎"
      );

    const closeButton =
      this.items.length > 1 &&
      h(
        "button",
        {
          type: "button",
          class: "script-icon",
          disabled: this.busy,
          "aria-label": `Fechar ${item.name}`,
          title: `Fechar ${item.name}`,
          click: () => this.callbacks.onClose(item.id)
        },
        "×"
      );

    return h("div", { class: `script-tab ${active ? "active" : ""}` }, selectButton, renameButton, closeButton);
  }

  private onKey(event: KeyboardEvent, id: string): void {
    if (event.key === "F2") {
      event.preventDefault();
      this.startRename(id);
      return;
    }
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = this.items.findIndex((i) => i.id === id);
    if (index < 0) return;
    const next = this.items[(index + step + this.items.length) % this.items.length];
    this.callbacks.onSelect(next.id);
    this.focusTab(next.id);
  }

  private focusTab(id: string): void {
    this.list.querySelector<HTMLButtonElement>(`button.script-select[data-script-id="${id}"]`)?.focus();
  }
}
