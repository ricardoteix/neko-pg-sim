export interface Brief {
  title: string;
  /** Parágrafos do minimundo. */
  story: string[];
  /** Listas auxiliares, como decisões do modelo. */
  notes: { title: string; items: string[] }[];
  questions: string[];
}

/** Lê as seções "## N. Título" de exemplos/minimundos.md. */
export function parseBriefs(markdown: string): Brief[] {
  return markdown
    .replace(/\r/g, "")
    .split(/^## \d+\. /m)
    .slice(1)
    .map((section) => {
      const [title, ...lines] = section.split("\n");
      const brief: Brief = { title: title.trim(), story: [], notes: [], questions: [] };
      let heading = "";
      for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
        const isHeading = /^\*\*([^*]+)\*\*$/.exec(line);
        const item = /^(?:-|\d+\.) (.+)$/.exec(line);
        if (isHeading && !/[.:]$/.test(isHeading[1])) {
          heading = isHeading[1];
          if (!heading.startsWith("Perguntas")) brief.notes.push({ title: heading, items: [] });
        } else if (item && heading.startsWith("Perguntas")) brief.questions.push(item[1]);
        else if (item && heading) brief.notes.at(-1)!.items.push(item[1]);
        // O negrito marca o que mudou em relação ao texto original: não interessa ao aluno
        else brief.story.push(line.replace(/\*\*/g, ""));
      }
      return brief;
    });
}
