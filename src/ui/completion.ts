import type { Completion, CompletionSource } from "@codemirror/autocomplete";
import { keywordCompletionSource, PostgreSQL, schemaCompletionSource, type SQLNamespace } from "@codemirror/lang-sql";
import { LanguageSupport } from "@codemirror/language";
import type { SchemaInfo } from "../engine/types";
import type { Names } from "../model/names";

/** `quoted` é o que entra no lugar quando o aluno já abriu aspas duplas. */
type NameCompletion = Completion & { quoted: string };

/**
 * A biblioteca põe aspas em todo nome com maiúscula ou acento, o que muda o nome procurado pelo
 * Postgres: `"Pessoa"` não encontra a tabela `pessoa`. Por isso informamos o texto exato de cada nome.
 */
export function schemaCompletions(schema: SchemaInfo, names: Names): CompletionSource {
  const complete = (item: { name: string; ident: string }, type: string): NameCompletion => ({
    label: names.show(item.name),
    type,
    apply: names.sql(item),
    quoted: `"${item.name.replace(/"/g, '""')}"`
  });
  const tables: SQLNamespace = Object.fromEntries(
    schema.tables.map((t) => [
      names.show(t.name).replace(/\./g, "\\."), // ponto sem barra separaria esquema e tabela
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

export function sqlLanguage(schema: SchemaInfo, names: Names): LanguageSupport {
  const { language } = PostgreSQL;
  return new LanguageSupport(language, [
    language.data.of({ autocomplete: schemaCompletions(schema, names) }),
    language.data.of({ autocomplete: keywordCompletionSource(PostgreSQL, true) })
  ]);
}
