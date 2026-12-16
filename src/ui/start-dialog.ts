import { MAX_DSL_BYTES, ModelError } from "../model/build";
import { EXAMPLES } from "../model/examples";
import { EMPTY_DB_TITLE, MAX_DB_TITLE } from "../store/session";
import type { Source } from "../store/workspace";
import { h } from "./dom";

/** Janela para escolher um exemplo ou trazer um modelo do Neko Model. */
export class StartDialog {
  private error = h("p", { class: "message error", role: "alert", hidden: true });
  private text = h("textarea", {
    id: "dsl",
    rows: 7,
    spellcheck: false,
    placeholder: "modeloLogico\ntabela Cliente {\n  id: int [pk, not null]\n  nome: varchar(100) [not null]\n}"
  });
  private file = h("input", { type: "file", id: "file", accept: ".nkm,.txt,text/plain", change: () => void this.readFile() });
  private emptyName = h("input", {
    type: "text",
    id: "empty-name",
    placeholder: EMPTY_DB_TITLE,
    maxlength: MAX_DB_TITLE,
    autocomplete: "off",
    spellcheck: "false",
    keydown: (event: Event) => {
      if ((event as KeyboardEvent).key === "Enter") this.choose({ dsl: null, example: null, title: this.emptyName.value });
    }
  });
  private fill = h("input", { type: "radio", name: "fill", value: "yes", checked: true });
  private close = h("button", { type: "button", click: () => this.dialog.close() }, "Voltar ao meu trabalho");
  private dialog: HTMLDialogElement;
  private required = true;

  constructor(private onChoose: (source: Source) => void) {
    this.dialog = h(
      "dialog",
      { class: "start", "aria-labelledby": "start-title" },
      h(
        "div",
        { class: "start-head" },
        h("img", { src: "./logo-circle.png", alt: "", width: 72, height: 72, class: "start-logo" }),
        h("h1", { id: "start-title" }, "Pratique SQL no navegador"),
        h(
          "p",
          {},
          "Escolha um exemplo, comece com um banco vazio ou traga um modelo feito no Neko Model. Tudo roda no seu computador, sem cadastro."
        )
      ),
      this.error,
      h("h2", {}, "Exemplos"),
      h(
        "ul",
        { class: "examples" },
        ...EXAMPLES.map((example) =>
          h(
            "li",
            {},
            h(
              "button",
              { type: "button", click: () => this.choose({ dsl: example.dsl, example }) },
              h("span", { class: "level" }, `Nível ${example.level}`),
              h("strong", {}, example.brief.title),
              h("span", {}, example.topics)
            )
          )
        )
      ),
      h("h2", {}, "Do zero"),
      h(
        "div",
        { class: "scratch-box" },
        h("label", { for: "empty-name" }, "Nome do banco (opcional)"),
        this.emptyName,
        h(
          "button",
          {
            type: "button",
            class: "scratch",
            click: () => this.choose({ dsl: null, example: null, title: this.emptyName.value })
          },
          h("strong", {}, "Começar com um banco vazio"),
          h("span", {}, "Crie suas próprias tabelas e views escrevendo CREATE TABLE em SQL.")
        )
      ),
      h("h2", {}, "Seu modelo"),
      h("label", { for: "file" }, "Arquivo .nkm"),
      this.file,
      h("label", { for: "dsl" }, "Ou cole o código do modelo"),
      this.text,
      h(
        "fieldset",
        {},
        h("legend", {}, "Dados iniciais"),
        h("label", {}, this.fill, " Criar dados fictícios"),
        h("label", {}, h("input", { type: "radio", name: "fill", value: "no" }), " Começar com tabelas vazias")
      ),
      h(
        "div",
        { class: "actions" },
        this.close,
        h(
          "button",
          {
            type: "button",
            class: "primary",
            click: () => this.choose({ dsl: this.text.value, example: null, fill: this.fill.checked })
          },
          "Criar banco"
        )
      )
    );
    this.dialog.addEventListener("cancel", (event) => {
      if (this.required) event.preventDefault();
    });
    document.body.append(this.dialog);
  }

  /** `required` impede fechar quando ainda não há nenhum trabalho aberto. */
  show(required: boolean, error?: unknown): void {
    this.required = required;
    this.close.hidden = required;
    this.error.hidden = !error;
    this.error.replaceChildren();
    if (error) {
      this.error.append(error instanceof Error ? error.message : String(error));
      if (error instanceof ModelError && error.technical) {
        this.error.append(
          h("details", {}, h("summary", {}, "Detalhe técnico"), h("code", {}, error.technical))
        );
      }
    }
    if (!this.dialog.open) this.dialog.showModal();
    if (error) this.error.scrollIntoView({ block: "nearest" });
  }

  hide(): void {
    this.dialog.close();
  }

  private choose(source: Source): void {
    this.onChoose(source);
  }

  private async readFile(): Promise<void> {
    const file = this.file.files?.[0];
    if (!file) return;
    if (file.size > MAX_DSL_BYTES) {
      this.file.value = "";
      return this.show(this.required, new ModelError("O arquivo é grande demais. O limite é de 256 KB."));
    }
    this.text.value = await file.text();
    this.show(this.required);
  }
}
