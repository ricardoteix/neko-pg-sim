import { h } from "./dom";

declare const __APP_VERSION__: string;

/** Versão principal do PostgreSQL que vem no PGlite. Um teste confere se continua certa. */
export const POSTGRES_VERSION = "19";

const link = (href: string, text: string) => h("a", { href, target: "_blank", rel: "noopener" }, text);

export function showAbout(): void {
  const dialog = h(
    "dialog",
    { class: "about", "aria-labelledby": "about-title" },
    h("h2", { id: "about-title" }, "Sobre o Neko PG Sim"),
    h("p", { class: "muted" }, `Versão ${__APP_VERSION__} · PostgreSQL ${POSTGRES_VERSION}`),
    h("p", {}, "Simulador para praticar SQL com modelos do Neko Model, em um PostgreSQL de verdade que roda dentro do navegador."),
    h("h3", {}, "Seus dados"),
    h("p", {}, "Modelos, SQL e dados ficam neste navegador. Nada é enviado a servidores."),
    h("h3", {}, "Licença"),
    h(
      "p",
      {},
      "Código disponível para uso não comercial: você pode usar, modificar e distribuir, inclusive em instituições de ensino. O uso comercial não é permitido. Veja a ",
      link("https://polyformproject.org/licenses/noncommercial/1.0.0", "PolyForm Noncommercial 1.0.0"),
      "."
    ),
    h("h3", {}, "Projeto"),
    h(
      "ul",
      {},
      h("li", {}, link("https://github.com/ricardoteix/neko-pg-sim", "Código no GitHub")),
      h("li", {}, link("https://ricardoteix.github.io/neko-model/", "Neko Model"), ", para criar os modelos"),
      h("li", {}, link("./licencas.txt", "Licenças de terceiros"), ", como PGlite e CodeMirror")
    ),
    h("div", { class: "actions" }, h("button", { type: "button", class: "primary", autofocus: true, click: () => dialog.close() }, "Fechar"))
  );
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

/** Mostra o link para copiar à mão, quando o navegador não permite copiar sozinho. */
export function showLink(url: string): void {
  const field = h("textarea", { id: "model-link", rows: 5, readonly: true }, url);
  const dialog = h(
    "dialog",
    { class: "confirm", "aria-labelledby": "link-title" },
    h("h2", { id: "link-title" }, "Copie o link do modelo"),
    h("label", { for: "model-link" }, "O navegador não permitiu copiar. O link já está selecionado: use Ctrl+C."),
    field,
    h("div", { class: "actions" }, h("button", { type: "button", click: () => dialog.close() }, "Fechar"))
  );
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  field.select();
}
