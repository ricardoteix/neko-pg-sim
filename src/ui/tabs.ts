import { h } from "./dom";

export interface Tab {
  id: string;
  label: string;
  panel: HTMLElement;
  onShow?: () => void;
}

/** Abas com navegação pelas setas, conforme o padrão ARIA. */
export class Tabs {
  readonly list = h("div", { role: "tablist", "aria-label": "Resultados" });
  private buttons = new Map<string, HTMLButtonElement>();

  constructor(private tabs: Tab[]) {
    for (const tab of tabs) {
      const button = h(
        "button",
        { type: "button", role: "tab", id: `tab-${tab.id}`, "aria-controls": `panel-${tab.id}`, click: () => this.show(tab.id) },
        tab.label
      );
      tab.panel.id = `panel-${tab.id}`;
      tab.panel.setAttribute("role", "tabpanel");
      tab.panel.setAttribute("aria-labelledby", `tab-${tab.id}`);
      this.buttons.set(tab.id, button);
      this.list.append(button);
    }
    this.list.addEventListener("keydown", (event) => {
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      const current = this.tabs.findIndex((t) => !t.panel.hidden);
      const next = this.tabs[(current + step + this.tabs.length) % this.tabs.length];
      this.show(next.id);
      this.buttons.get(next.id)!.focus();
    });
    this.select(tabs[0].id);
  }

  show(id: string): void {
    this.select(id);
    this.tabs.find((t) => t.id === id)!.onShow?.();
  }

  /** Troca a aba sem disparar o carregamento do conteúdo. */
  select(id: string): void {
    for (const tab of this.tabs) {
      const active = tab.id === id;
      tab.panel.hidden = !active;
      const button = this.buttons.get(tab.id)!;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    }
  }
}
