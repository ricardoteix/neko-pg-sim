import type { Brief } from "../model/briefs";
import { h, withCode } from "./dom";

export function renderBrief(brief: Brief): HTMLElement[] {
  return [
    h("h2", {}, brief.title),
    h("h3", {}, "Pratique"),
    h("ol", { class: "questions" }, ...brief.questions.map((q) => h("li", {}, ...withCode(q)))),
    h("h3", {}, "Minimundo"),
    ...brief.story.map((p) => h("p", {}, ...withCode(p))),
    ...brief.notes.map((note) =>
      h("details", {}, h("summary", {}, note.title), h("ul", {}, ...note.items.map((i) => h("li", {}, ...withCode(i)))))
    )
  ];
}
