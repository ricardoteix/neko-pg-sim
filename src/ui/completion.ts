import type { Completion, CompletionSource } from "@codemirror/autocomplete";
import { keywordCompletionSource, PostgreSQL, schemaCompletionSource, type SQLNamespace } from "@codemirror/lang-sql";
import { LanguageSupport } from "@codemirror/language";
import type { SchemaInfo } from "../engine/types";

/** `quoted` é o que entra no lugar quando o aluno já abriu aspas duplas. */
type NameCompletion = Completion & { quoted: string };

/**
 * A biblioteca decide sozinha quando usar aspas. Aqui vale o que o próprio Postgres informa em `ident`:
 * aspas só quando o nome exige.
 */
export function schemaCompletions(schema: SchemaInfo): CompletionSource {
  const complete = (item: { name: string; ident: string }, type: string): NameCompletion => ({
    label: item.name,
    type,
    apply: item.ident,
    quoted: `"${item.name.replace(/"/g, '""')}"`
  });
  const tables: SQLNamespace = Object.fromEntries(
    schema.tables.map((t) => [
      t.name.replace(/\./g, "\\."), // ponto sem barra separaria esquema e tabela
      { self: complete(t, "type"), children: t.columns.map((c) => complete(c, "property")) }
    ])
  );
  const source = schemaCompletionSource({ dialect: PostgreSQL, schema: tables });
  return async (context) => {
    const result = await source(context);
    if (!result || context.state.sliceDoc(result.from, result.from + 1) !== '"') return result;
    return { ...result, options: result.options.map((o) => ("quoted" in o ? { ...o, apply: (o as NameCompletion).quoted } : o)) };
  };
}

export function sqlLanguage(schema: SchemaInfo): LanguageSupport {
  const { language } = PostgreSQL;
  return new LanguageSupport(language, [
    language.data.of({ autocomplete: schemaCompletions(schema) }),
    language.data.of({ autocomplete: keywordCompletionSource(PostgreSQL, true) })
  ]);
}
