import { PostgreSQL, sql } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorSelection, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, type DecorationSet } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import type { SchemaInfo } from "../engine/types";
import type { Names } from "../model/names";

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

export class Editor {
  private language = new Compartment();
  private view: EditorView;

  constructor(parent: HTMLElement, onRun: () => void, onChange: (text: string) => void) {
    this.view = new EditorView({
      parent,
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (onRun(), true) }])),
        basicSetup,
        this.language.of(sql({ dialect: PostgreSQL })),
        syntaxHighlighting(colors),
        errorField,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": "Editor de SQL" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChange(this.text);
        })
      ]
    });
  }

  get text(): string {
    return this.view.state.doc.toString();
  }

  set text(value: string) {
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: value } });
  }

  /** A seleção, se houver, ou o texto inteiro, com a posição de onde começa. */
  get target(): { sql: string; offset: number } {
    const { from, to, empty } = this.view.state.selection.main;
    return empty ? { sql: this.text, offset: 0 } : { sql: this.view.state.sliceDoc(from, to), offset: from };
  }

  suggest(schema: SchemaInfo, names: Names): void {
    const tables = Object.fromEntries(
      schema.tables.map((t) => [names.show(t.name), t.columns.map((c) => names.show(c.name))])
    );
    this.view.dispatch({
      effects: this.language.reconfigure(sql({ dialect: PostgreSQL, schema: tables, upperCaseKeywords: true }))
    });
  }

  showError(range: { from: number; to: number } | null): void {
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
