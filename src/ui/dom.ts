type Child = Node | string | null | undefined | false;
type Props = Record<string, string | number | boolean | EventListener | undefined>;

/**
 * Cria um elemento. Textos entram sempre como texto: este projeto não usa innerHTML,
 * porque modelos, dados e mensagens podem conter HTML.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (typeof value === "function") element.addEventListener(name, value);
    else if (value === true) element.setAttribute(name, "");
    else if (value !== false && value !== undefined) element.setAttribute(name, String(value));
  }
  element.append(...children.filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
  return element;
}

/** Como `h`, para elementos de SVG. */
export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  props: Record<string, string | number> = {},
  ...children: (Node | string)[]
): SVGElementTagNameMap[K] {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(props)) element.setAttribute(name, String(value));
  element.append(...children);
  return element;
}

export const plural = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;

/** Texto com trechos entre crases exibidos como código. */
export function withCode(text: string): (Node | string)[] {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? h("code", {}, part) : part));
}

/** Pergunta em uma janela do próprio site. Devolve true se a pessoa confirmar. */
/** Pede um texto curto, como o nome do banco. Devolve null se o aluno cancelar. */
export function textDialog(options: {
  title: string;
  text?: string;
  label: string;
  value?: string;
  placeholder?: string;
  maxLength?: number;
  action: string;
}): Promise<string | null> {
  return new Promise((resolve) => {
    const input = h("input", {
      type: "text",
      id: "text-dialog-input",
      value: options.value ?? "",
      placeholder: options.placeholder ?? "",
      maxlength: options.maxLength ?? 60,
      autocomplete: "off",
      spellcheck: "false"
    });
    const dialog = h(
      "dialog",
      { class: "confirm", "aria-labelledby": "text-dialog-title" },
      h(
        "form",
        { method: "dialog" },
        h("h2", { id: "text-dialog-title" }, options.title),
        ...(options.text ? [h("p", {}, options.text)] : []),
        h("label", { for: "text-dialog-input" }, options.label),
        input,
        h(
          "div",
          { class: "actions" },
          h("button", { type: "button", click: () => dialog.close() }, "Cancelar"),
          h("button", { type: "submit", class: "primary", value: "ok" }, options.action)
        )
      )
    );
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "ok" ? input.value : null);
    });
    document.body.append(dialog);
    dialog.showModal();
    input.select();
  });
}

export function confirmDialog(title: string, text: string, action: string): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = h(
      "dialog",
      { class: "confirm", "aria-labelledby": "confirm-title" },
      h("h2", { id: "confirm-title" }, title),
      h("p", {}, text),
      h(
        "div",
        { class: "actions" },
        h("button", { type: "button", autofocus: true, click: () => dialog.close() }, "Cancelar"),
        h("button", { type: "button", class: "primary", click: () => dialog.close("ok") }, action)
      )
    );
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "ok");
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
