import { h } from "./dom";

export interface MenuItem {
  icon: string;
  label: string;
  /** Uma ação, ou o endereço de uma página que abre em outra aba. */
  action: (() => void) | { href: string };
  /** Motivo de a ação não estar disponível agora. */
  unavailable?: string | null | false;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

/** Botão de menu com navegação pelas setas, conforme o padrão ARIA. */
export class Menu {
  readonly root: HTMLElement;
  private button: HTMLButtonElement;
  private list = h("div", { role: "menu", id: "main-menu", class: "menu", "aria-label": "Menu principal", hidden: true });

  /** `sections` é chamada a cada abertura, para refletir o estado do momento. */
  constructor(private sections: () => MenuSection[]) {
    this.button = h(
      "button",
      {
        type: "button",
        class: "menu-button",
        title: "Menu principal",
        "aria-label": "Menu principal",
        "aria-haspopup": "menu",
        "aria-controls": "main-menu",
        "aria-expanded": "false",
        click: () => (this.open ? this.close() : this.show(0))
      },
      h("span", { "aria-hidden": "true" }, "☰")
    );
    this.root = h("div", { class: "menu-root" }, this.button, this.list);
    this.root.addEventListener("keydown", (event) => this.onKey(event));
    document.addEventListener("pointerdown", (event) => {
      if (this.open && !this.root.contains(event.target as Node)) this.close();
    });
  }

  /** Refaz as ações se o menu estiver aberto, sem perder o foco. */
  refresh(): void {
    if (this.open) this.show(Math.max(0, this.items.indexOf(document.activeElement as HTMLElement)));
  }

  private get open(): boolean {
    return !this.list.hidden;
  }

  private get items(): HTMLElement[] {
    return [...this.list.querySelectorAll<HTMLElement>("[role=menuitem]")];
  }

  private show(focus: number): void {
    this.list.replaceChildren(
      ...this.sections().map(({ title, items }) =>
        h(
          "div",
          { role: "group", "aria-label": title },
          h("p", { class: "menu-title", "aria-hidden": "true" }, title),
          ...items.map((item) => this.item(item))
        )
      )
    );
    this.list.hidden = false;
    this.button.setAttribute("aria-expanded", "true");
    this.items.at(focus)?.focus();
  }

  private close(): void {
    this.list.hidden = true;
    this.button.setAttribute("aria-expanded", "false");
  }

  private item({ icon, label, action, unavailable }: MenuItem): HTMLElement {
    const content = [
      h("span", { "aria-hidden": "true" }, icon),
      h("span", {}, label, unavailable && h("small", {}, unavailable))
    ];
    const common = { role: "menuitem", tabindex: -1 };
    if (unavailable) return h("button", { ...common, type: "button", "aria-disabled": "true" }, ...content);
    if (typeof action !== "function") {
      return h("a", { ...common, href: action.href, target: "_blank", rel: "noopener", click: () => this.close() }, ...content);
    }
    const run = () => {
      this.close();
      this.button.focus(); // a ação pode abrir uma janela, que devolve o foco para cá ao fechar
      action();
    };
    return h("button", { ...common, type: "button", click: run }, ...content);
  }

  private onKey(event: KeyboardEvent): void {
    if (!this.open) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      return this.show(event.key === "ArrowDown" ? 0 : -1);
    }
    const { items } = this;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const target = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: current <= 0 ? items.length - 1 : current - 1,
      Home: 0,
      End: items.length - 1
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      items[target].focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      this.button.focus();
    } else if (event.key === "Tab") {
      this.close();
    }
  }
}
