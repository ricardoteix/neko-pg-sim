import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorSelection, EditorState, Prec, StateEffect, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, keymap, type DecorationSet } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import type { SchemaInfo } from "../engine/types";
import { statementAt } from "../sql/tokenizer";
import { sqlLanguage } from "./completion";

/** O que executar quando não há seleção: o comando sob o cursor ou o script inteiro. */
export type RunScope = "statement" | "all";

const setError = StateEffect.define<{ from: number; to: number } | null>();
const errorField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) marks = Decoration.none;
    for (const effect of transaction.effects) {
      if (effect.is(setError)) {
        marks = effect.value
          ? Decoration.set([Decoration.mark({ class: "cm-sql-error" }).range(effect.value.from, effect.value.to)])
          : Decoration.none;
      }
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field)
});

const colors = HighlightStyle.define([
  { tag: tags.keyword, color: "#1d4ed8", fontWeight: "600" },
  { tag: [tags.string, tags.special(tags.string)], color: "#0f6b3c" },
  { tag: [tags.number, tags.bool, tags.null], color: "#9a3412" },
  { tag: tags.comment, color: "#5e6c84", fontStyle: "italic" },
  { tag: tags.typeName, color: "#6d28d9" }
]);

interface TabStateEntry {
  state: EditorState;
  schema: SchemaInfo;
}

export class Editor {
  private language = new Compartment();
  private view: EditorView;
  private schema: SchemaInfo = { tables: [] };
  private currentId = "s1";
  private states = new Map<string, TabStateEntry>();

  constructor(
    parent: HTMLElement,
    private onRun: (scope: RunScope) => void,
    private onChange: (id: string, text: string) => void
  ) {
    const initial = this.createState("");
    this.states.set(this.currentId, { state: initial, schema: this.schema });
    this.view = new EditorView({ parent, state: initial });
  }

  private extensions(): Extension[] {
    return [
      Prec.highest(
        keymap.of([
          { key: "Mod-Enter", run: () => (this.onRun("statement"), true) },
          { key: "Shift-Mod-Enter", run: () => (this.onRun("all"), true) }
        ])
      ),
      basicSetup,
      this.language.of(sqlLanguage(this.schema)),
      syntaxHighlighting(colors),
      errorField,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Editor de SQL" }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) this.onChange(this.currentId, this.text);
      })
    ];
  }

  private createState(doc: string): EditorState {
    return EditorState.create({ doc, extensions: this.extensions() });
  }

  get activeId(): string {
    return this.currentId;
  }

  get text(): string {
    return this.view.state.doc.toString();
  }

  set text(value: string) {
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: value } });
  }

  textOf(id: string): string {
    if (id === this.currentId) return this.text;
    return this.states.get(id)?.state.doc.toString() ?? "";
  }

  /** Reinicia o conjunto de abas (ao restaurar sessão ou abrir outro modelo). */
  resetTabs(items: { id: string; text: string }[], activeId: string): void {
    this.states.clear();
    for (const item of items) {
      this.states.set(item.id, { state: this.createState(item.text), schema: this.schema });
    }
    const targetId = this.states.has(activeId) ? activeId : items[0].id;
    this.currentId = targetId;
    this.view.setState(this.states.get(targetId)!.state);
  }

  /** Ativa uma aba existente (ou cria seu estado), preservando histórico e cursor da anterior. */
  activateTab(id: string, initialText = ""): void {
    if (this.states.has(this.currentId)) {
      this.states.set(this.currentId, { state: this.view.state, schema: this.schema });
    }
    let entry = this.states.get(id);
    if (!entry) {
      entry = { state: this.createState(initialText), schema: this.schema };
      this.states.set(id, entry);
    }
    this.currentId = id;
    this.view.setState(entry.state);
    if (entry.schema !== this.schema) {
      this.view.dispatch({ effects: this.language.reconfigure(sqlLanguage(this.schema)) });
      this.states.set(id, { state: this.view.state, schema: this.schema });
    }
  }

  removeTab(id: string): void {
    this.states.delete(id);
  }

  /**
   * A seleção, se houver; senão o comando sob o cursor ou o texto inteiro, conforme `scope`.
   * Vem com a posição de onde começa, para marcar erros no lugar certo.
   */
  target(scope: RunScope = "all"): { sql: string; offset: number } {
    const { from, to, empty, head } = this.view.state.selection.main;
    if (!empty) return { sql: this.view.state.sliceDoc(from, to), offset: from };
    if (scope === "statement") return statementAt(this.text, head) ?? { sql: this.text, offset: 0 };
    return { sql: this.text, offset: 0 };
  }

  suggest(schema: SchemaInfo): void {
    this.schema = schema;
    this.view.dispatch({ effects: this.language.reconfigure(sqlLanguage(schema)) });
    this.states.set(this.currentId, { state: this.view.state, schema });
  }

  showError(range: { from: number; to: number } | null, tabId = this.currentId): void {
    if (tabId !== this.currentId) {
      const entry = this.states.get(tabId);
      if (!entry) return;
      const len = entry.state.doc.length;
      const clamped =
        range && len > 0
          ? (() => {
              let from = Math.min(range.from, len);
              const to = Math.min(Math.max(range.to, from + 1), len);
              if (from === to) from = to - 1;
              return { from, to };
            })()
          : null;
      this.states.set(tabId, {
        state: entry.state.update({ effects: setError.of(clamped) }).state,
        schema: entry.schema
      });
      return;
    }

    const length = this.view.state.doc.length;
    if (!range || length === 0) return this.view.dispatch({ effects: setError.of(null) });
    let from = Math.min(range.from, length);
    const to = Math.min(Math.max(range.to, from + 1), length);
    if (from === to) from = to - 1;
    this.view.dispatch({
      effects: [setError.of({ from, to }), EditorView.scrollIntoView(from)],
      selection: this.view.state.selection.main.empty ? EditorSelection.cursor(to) : undefined
    });
  }

  focus(): void {
    this.view.focus();
  }
}
