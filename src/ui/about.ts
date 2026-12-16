import { h } from "./dom";

declare const __APP_VERSION__: string;

/** Versão principal do PostgreSQL que vem no PGlite. Um teste confere se continua certa. */
export const POSTGRES_VERSION = "19";

const link = (href: string, text: string) => h("a", { href, target: "_blank", rel: "noopener" }, text);

const HIGHLIGHTS = [
  "PostgreSQL de verdade no navegador, sem instalar nada",
  "Erros explicados em português, com o trecho marcado no editor",
  "SELECT passo a passo, na ordem em que o banco executa",
  "Vários scripts .sql em abas, com resultados em tabela ou gráfico"
];

export function showAbout(): void {
  const close = () => dialog.close();
  const dialog = h(
    "dialog",
    { class: "about", "aria-labelledby": "about-title" },
    h(
      "div",
      { class: "about-head" },
      h("img", { src: "./logo-face.png", alt: "", width: 40, height: 40 }),
      h(
        "div",
        {},
        h("h2", { id: "about-title" }, "Sobre o Neko PG Sim"),
        h("p", { class: "about-subtitle" }, "Simulador de PostgreSQL e editor SQL para aprender banco de dados")
      ),
      h("button", { type: "button", class: "about-close", "aria-label": "Fechar janela Sobre", autofocus: true, click: close }, "×")
    ),
    h(
      "div",
      { class: "about-hero" },
      h("img", { src: "./logo-circle.png", alt: "", width: 96, height: 96 }),
      h("p", { class: "about-kaomoji", "aria-hidden": "true" }, "(=^･ω･^=)"),
      h("p", { class: "about-version" }, `Versão ${__APP_VERSION__} · PostgreSQL ${POSTGRES_VERSION}`)
    ),
    h(
      "p",
      { class: "about-description" },
      "Pratique SQL com modelos do Neko Model, em um PostgreSQL de verdade que roda dentro do navegador."
    ),
    h(
      "section",
      { class: "about-card", "aria-labelledby": "about-highlights" },
      h("h3", { id: "about-highlights" }, "Destaques"),
      h("ul", {}, ...HIGHLIGHTS.map((text) => h("li", {}, text)))
    ),
    h("p", { class: "about-privacy" }, "🔒 Modelos, SQL e dados ficam neste navegador. Nada é enviado a servidores."),
    h(
      "div",
      { class: "about-footer" },
      h(
        "ul",
        { class: "about-links" },
        h("li", {}, link("https://github.com/ricardoteix/neko-pg-sim", "🐙 GitHub")),
        h("li", {}, link("https://ricardoteix.github.io/neko-model/", "Neko Model")),
        h("li", {}, link("./licencas.txt", "Licenças de terceiros"))
      ),
      h(
        "a",
        {
          class: "about-badge",
          href: "https://polyformproject.org/licenses/noncommercial/1.0.0",
          target: "_blank",
          rel: "noopener"
        },
        "Licença PolyForm Noncommercial"
      )
    ),
    h(
      "p",
      { class: "about-license" },
      "Uso não comercial: você pode usar, modificar e distribuir, inclusive em instituições de ensino. O uso comercial não é permitido."
    ),
    h("div", { class: "actions" }, h("button", { type: "button", class: "primary", click: close }, "Fechar"))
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
