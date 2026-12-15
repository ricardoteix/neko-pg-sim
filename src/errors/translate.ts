import type { DbError, SchemaInfo } from "../engine/types";
import { closest, tableByName } from "../model/names";
import { findPrematureSelectAlias } from "../sql/select-clauses";
import { tokenize, type Token } from "../sql/tokenizer";

export interface Explanation {
  title: string;
  text: string;
  tip: string;
  /** Trecho do SQL a destacar, em índices do texto executado. */
  range: { from: number; to: number } | null;
  /** Há uma explicação própria para este código? */
  known: boolean;
}

export interface ErrorContext {
  sql: string;
  schema: SchemaInfo;
}

type Text = Omit<Explanation, "range" | "known">;
type Translator = (error: DbError, ctx: ErrorContext, token: Token | undefined) => Text | null;

const KEYWORDS = [
  "SELECT", "INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "FROM", "WHERE", "INTO", "VALUES", "SET",
  "JOIN", "LEFT", "INNER", "GROUP", "ORDER", "HAVING", "LIMIT", "TABLE", "BEGIN", "COMMIT", "ROLLBACK", "DISTINCT"
];

const TYPES: Record<string, string> = {
  integer: "número inteiro",
  bigint: "número inteiro",
  smallint: "número inteiro",
  numeric: "número",
  real: "número",
  "double precision": "número",
  date: "data",
  time: "hora",
  "time without time zone": "hora",
  timestamp: "data e hora",
  "timestamp without time zone": "data e hora",
  "timestamp with time zone": "data e hora",
  boolean: "verdadeiro ou falso",
  "character varying": "texto",
  character: "texto",
  text: "texto"
};
const typeName = (type: string) => TYPES[type.replace(/\(.*\)/, "")] ?? type;

const EXAMPLES: Record<string, string> = {
  "número inteiro": "Escreva números inteiros sem aspas, como 10.",
  número: "Escreva números sem aspas e com ponto, como 10.50.",
  data: "Escreva datas entre aspas simples, com ano, mês e dia: '2026-03-15'.",
  "data e hora": "Escreva data e hora entre aspas simples: '2026-03-15 14:30'.",
  hora: "Escreva a hora entre aspas simples: '14:30'.",
  "verdadeiro ou falso": "Use true ou false, sem aspas.",
  texto: "Escreva textos entre aspas simples: 'Ana'."
};

/** O nome como o aluno digitou, já que o Postgres o devolve em minúsculas. */
const asWritten = (name: string, token: Token | undefined) => (token?.text.toLowerCase() === name ? token.text : name);

/** FROM 'Pessoa', UPDATE Pessoa SET 'nome' = ..., INSERT INTO Pessoa ('nome') ... */
function nameInSingleQuotes(token: Token, { sql, schema }: ErrorContext): Text | null {
  const written = token.text.slice(1, -1);
  const before = tokenize(sql).filter((t) => t.end <= token.start).at(-1)?.text.toUpperCase() ?? "";
  const isTable = ["FROM", "JOIN", "INTO", "UPDATE", "TABLE"].includes(before);
  if (!isTable && !["SET", "(", ","].includes(before)) return null;
  const options = isTable ? schema.tables : schema.tables.flatMap((t) => t.columns);
  const found = options.find((o) => o.name.toLowerCase() === written.toLowerCase());
  if (!isTable && !found) return null; // pode ser mesmo um texto
  const guess = found ?? options.find((o) => o.name === closest(written, options.map((x) => x.name)));
  const kind = isTable ? "tabela" : "coluna";
  return {
    title: `O nome da ${kind} está entre aspas simples`,
    text: `Aspas simples indicam um texto, como 'Ana'. Aqui o banco esperava o nome de uma ${kind}.`,
    tip: guess ? `Escreva o nome assim: ${guess.ident}.` : "Escreva o nome sem as aspas simples."
  };
}

/** O nome existe, mas com outra combinação de maiúsculas: Pessoa sem aspas, "pessoa" ou "NOME". */
function wrongCase(kind: "tabela" | "coluna", written: string, item: { name: string; ident: string }, quoted: boolean): Text {
  if (!quoted) {
    return {
      title: `Faltam as aspas duplas em ${item.name}`,
      text: `Sem aspas duplas, o PostgreSQL troca as maiúsculas por minúsculas e procura ${item.name.toLowerCase()}. Esta ${kind} se chama ${item.name}.`,
      tip: `Escreva com aspas duplas: ${item.ident}.`
    };
  }
  return {
    title: `A ${kind} "${written}" não existe`,
    text: `Esta ${kind} se chama ${item.name}. Com aspas duplas, cada maiúscula e minúscula precisa ser igual.`,
    tip: `Escreva ${item.ident}.`
  };
}
const sameLetters = <T extends { name: string }>(items: T[], name: string) =>
  items.find((i) => i.name !== name && i.name.toLowerCase() === name.toLowerCase());

/** "Key (a, b)=(1, 99) ..." vira { columns: ["a", "b"], values: "1, 99" } */
function readKey(detail = ""): { columns: string[]; values: string; other: string } | null {
  const match = /^Key \((.+?)\)=\((.*)\) (?:already|is|conflicts)/.exec(detail);
  if (!match) return null;
  return {
    columns: match[1].split(", ").map((c) => c.replace(/^"|"$/g, "")),
    values: match[2],
    other: /table "(.+?)"/.exec(detail)?.[1] ?? ""
  };
}

const translators: Record<string, Translator> = {
  // Sintaxe
  "42601": ({ message }, ctx, token) => {
    if (message.startsWith("unterminated quoted")) {
      return {
        title: "Faltou fechar as aspas",
        text: "Um texto foi aberto com aspas e não foi fechado.",
        tip: "Todo texto começa e termina com aspas simples, como 'Ana'."
      };
    }
    if (/INSERT has more (expressions|target)/.test(message)) {
      const tooMany = message.includes("more expressions");
      return {
        title: "A quantidade de valores não bate com a de colunas",
        text: `O INSERT tem ${tooMany ? "mais valores do que colunas" : "mais colunas do que valores"}.`,
        tip: "Informe um valor para cada coluna, na mesma ordem."
      };
    }
    if (message.includes("end of input")) {
      return {
        title: "O comando está incompleto",
        text: "O SQL terminou antes do esperado.",
        tip: "Veja se falta alguma parte no fim, como um valor, o nome de uma tabela ou um parêntese."
      };
    }
    const name = token?.kind === "string" ? nameInSingleQuotes(token, ctx) : null;
    if (name) return name;
    const word = token?.text ?? /near "(.*?)"/.exec(message)?.[1] ?? "";
    const guess = token?.kind === "word" && !KEYWORDS.includes(word.toUpperCase()) ? closest(word, KEYWORDS) : null;
    return {
      title: "Erro de escrita no comando",
      text: `O banco não entendeu o comando perto de ${word || "um trecho do SQL"}.`,
      tip: guess ? `Você quis dizer ${guess}?` : "Confira essa palavra e o que vem logo antes dela: pode faltar uma vírgula, um parêntese ou uma palavra."
    };
  },

  // Tabela inexistente
  "42P01": ({ message }, { schema, sql }, token) => {
    const alias = /missing FROM-clause entry for table "(.+?)"/.exec(message)?.[1];
    if (alias) {
      const table = schema.tables.find((t) => t.name.toLowerCase() === alias.toLowerCase());
      const tokens = tokenize(sql);
      if (table && table.name !== alias && tokens.some((t) => t.text === table.ident)) return wrongCase("tabela", alias, table, false);
      const written = tokens.find((t) => t.text.toLowerCase() === alias)?.text ?? alias;
      return {
        title: `${written} não está no FROM`,
        text: `O comando usa ${written}, mas essa tabela ou apelido não aparece no FROM.`,
        tip: `Inclua ${table?.ident ?? alias} com um JOIN ou confira o apelido usado.`
      };
    }
    const table = /relation "(.+?)" does not exist/.exec(message)?.[1];
    if (!table) return null;
    const sameName = sameLetters(schema.tables, table);
    if (sameName) return wrongCase("tabela", table, sameName, token?.kind === "quoted");
    const written = asWritten(table, token);
    const guess = tableByName(schema, closest(table, schema.tables.map((t) => t.name)) ?? "");
    const list = schema.tables.filter((t) => t.kind === "table").map((t) => t.ident);
    return {
      title: `A tabela ${written} não existe`,
      text: `O banco não encontrou nenhuma tabela chamada ${written}.`,
      tip: guess
        ? `Você quis dizer ${guess.ident}?`
        : list.length
          ? `Tabelas disponíveis: ${list.slice(0, 12).join(", ")}.`
          : "Este banco ainda não tem tabelas."
    };
  },

  // Coluna inexistente
  "42703": ({ message }, { schema, sql }, token) => {
    const match = /column "?(?:(\w+)\.)?(.+?)"?(?: of relation "(.+?)")? does not exist/.exec(message);
    if (!match) return null;
    const column = match[2];
    const mentioned = new Set(tokenize(sql).map((t) => t.text.replace(/^"|"$/g, "").toLowerCase()));
    const inUse = schema.tables.filter((t) => (match[3] ? t.name === match[3] : mentioned.has(t.name.toLowerCase())));
    const columns = (inUse.length ? inUse : schema.tables).flatMap((t) => t.columns);
    const quoted = token?.kind === "quoted";
    const sameName = sameLetters(columns, column);
    if (sameName) return wrongCase("coluna", column, sameName, quoted);
    if (!match[1] && token) {
      const premature = findPrematureSelectAlias(sql, token.start, column, quoted);
      if (premature) {
        const written = asWritten(column, token);
        return {
          title: `O apelido ${written} ainda não existe no ${premature.clauseName}`,
          text: `O banco avalia o ${premature.clauseName} (${premature.stepNumber}º passo) antes do SELECT (5º passo), onde o apelido ${written} é criado.`,
          tip: `No ${premature.clauseName}, repita a expressão ${premature.expr}. No ORDER BY (6º passo) o apelido já funciona.`
        };
      }
    }
    if (quoted) {
      return {
        title: "Textos usam aspas simples",
        text: `Aspas duplas indicam o nome de uma coluna, e não existe uma coluna chamada ${column}.`,
        tip: `Se ${column} é um texto, escreva '${column}'.`
      };
    }
    const written = asWritten(column, token);
    const wanted = closest(column, columns.map((c) => c.name));
    const guess = columns.find((c) => c.name === wanted);
    const where = inUse.length === 1 ? ` em ${inUse[0].name}` : "";
    const list = inUse.length === 1 ? inUse[0].columns.map((c) => c.ident) : [];
    return {
      title: `A coluna ${written} não existe`,
      text: `O banco não encontrou a coluna ${written}${where}.`,
      tip: guess
        ? `Você quis dizer ${guess.ident}?`
        : list.length
          ? `Colunas disponíveis: ${list.join(", ")}. Se for um texto, use aspas simples: '${written}'.`
          : `Confira o nome na lista de tabelas. Se for um texto, use aspas simples: '${written}'.`
    };
  },

  // Coluna ambígua
  "42702": ({ message }) => {
    const column = /"(.+?)"/.exec(message)?.[1] ?? "";
    return {
      title: `${column} existe em mais de uma tabela`,
      text: `O banco não sabe de qual tabela deve pegar a coluna ${column}.`,
      tip: `Escreva a tabela ou o apelido antes da coluna, como Tabela.${column}.`
    };
  },

  // PK ou UNIQUE repetida
  "23505": ({ detail, table = "" }, { schema }) => {
    const key = readKey(detail);
    if (!key) return null;
    const columns = key.columns.join(", ");
    const pk = tableByName(schema, table)?.columns.filter((c) => c.isPk).map((c) => c.name) ?? [];
    const isPk = pk.length === key.columns.length && pk.every((c) => key.columns.includes(c));
    return {
      title: `Já existe uma linha com ${columns} = ${key.values}`,
      text: isPk
        ? `${columns} é a chave primária de ${table}, então cada valor só pode aparecer uma vez.`
        : `Em ${table}, ${columns} não pode se repetir.`,
      tip: "Use um valor diferente ou altere a linha que já existe com UPDATE."
    };
  },

  // FK inválida
  "23503": ({ message, detail, table = "" }) => {
    const key = readKey(detail);
    if (!key) return null;
    const columns = key.columns.join(", ");
    const other = key.other;
    const own = table;
    if (message.startsWith("insert or update")) {
      return {
        title: `Não existe ${other} com o valor ${key.values}`,
        text: `A coluna ${columns} de ${own} aponta para ${other}, mas não há nenhuma linha lá com o valor ${key.values}.`,
        tip: `Crie essa linha em ${other} primeiro ou use um valor que já exista.`
      };
    }
    // Aqui o Postgres informa em `table` a tabela filha, que ainda usa a linha
    const parent = /on table "(.+?)" violates/.exec(message)?.[1] ?? "";
    return {
      title: `Há linhas em ${other} ligadas a esta linha de ${parent}`,
      text: `A linha de ${parent} com ${columns} = ${key.values} ainda é usada em ${other}. Sem ela, essas linhas apontariam para algo que não existe.`,
      tip: `Apague ou altere primeiro as linhas de ${other} que usam esse valor.`
    };
  },

  // NOT NULL
  "23502": ({ column = "", table = "" }) => ({
    title: `${column} é obrigatório`,
    text: `A coluna ${column} é obrigatória em ${table} e ficou sem valor (NULL).`,
    tip: `Informe um valor para ${column}.`
  }),

  // Texto longo demais
  "22001": ({ message }) => {
    const size = /\((\d+)\)/.exec(message)?.[1];
    return {
      title: "O texto é longo demais",
      text: size ? `A coluna aceita no máximo ${size} ${size === "1" ? "caractere" : "caracteres"}.` : "O texto passa do tamanho da coluna.",
      tip: "Use um texto menor. O tamanho de cada coluna aparece na lista de tabelas."
    };
  },

  // Número fora do limite
  "22003": () => ({
    title: "O número não cabe na coluna",
    text: "O valor é maior do que o tipo da coluna permite.",
    tip: "Confira o tipo da coluna na lista de tabelas. Em decimal(10,2), por exemplo, cabem 8 dígitos antes do ponto."
  }),

  // Valor que não pode ser convertido
  "22P02": ({ message }) => invalidValue(message),
  "22007": ({ message }) => invalidValue(message),
  "22008": ({ message }) => {
    const value = /: "(.*)"/.exec(message)?.[1] ?? "";
    return { title: "Data ou hora inválida", text: `${value || "O valor"} não é uma data ou hora válida.`, tip: EXAMPLES.data };
  },

  // Tipo da expressão diferente do tipo da coluna
  "42804": ({ message }) => {
    const match = /column "(.+?)" is of type (.+?) but expression is of type (.+)/.exec(message);
    if (!match) return null;
    const wanted = typeName(match[2]);
    return {
      title: `Tipo errado para ${match[1]}`,
      text: `${match[1]} guarda ${wanted}, mas recebeu ${typeName(match[3])}.`,
      tip: EXAMPLES[wanted] ?? "Confira a ordem dos valores e o tipo da coluna."
    };
  },

  // Operador ou função inexistente
  "42883": ({ message }) => {
    const operator = /operator does not exist: (.+?) ([^\w\s]+) (.+)/.exec(message);
    if (operator) {
      const [left, right] = [typeName(operator[1]), typeName(operator[3])];
      return {
        title: "Tipos diferentes na comparação",
        text: `O operador ${operator[2]} não funciona entre ${left} e ${right}.`,
        tip: left === "texto" || right === "texto" ? EXAMPLES.texto : "Compare valores do mesmo tipo."
      };
    }
    const name = /function (.+?)\(/.exec(message)?.[1];
    if (!name) return null;
    return {
      title: `A função ${name} não existe para esses valores`,
      text: `O PostgreSQL não tem uma função ${name} que aceite esses tipos.`,
      tip: "Confira o nome da função e os valores entre parênteses."
    };
  },

  // GROUP BY
  "42803": ({ message }) => {
    const raw = /column "(.+?)" must appear/.exec(message)?.[1];
    if (!raw) {
      return {
        title: "Função de agregação no lugar errado",
        text: "Funções como COUNT e SUM não podem ser usadas no WHERE (2º passo), que filtra linhas antes do GROUP BY (3º passo) formar os grupos.",
        tip: "Para filtrar pelo resultado de uma agregação, use HAVING (4º passo) no lugar de WHERE."
      };
    }
    const column = raw.split(".").at(-1)!;
    return {
      title: `${column} precisa estar no GROUP BY`,
      text: `O comando junta várias linhas em uma, e o banco não sabe qual valor de ${column} mostrar.`,
      tip: `Inclua ${column} no GROUP BY ou use uma função como COUNT, SUM ou MAX.`
    };
  },

  // Transação com erro
  "25P02": () => ({
    title: "A transação está com erro",
    text: "Um comando falhou depois do BEGIN. Até você desfazer a transação, o banco ignora os próximos comandos.",
    tip: "Execute ROLLBACK para desfazer e continuar."
  }),

  // Objeto já existe
  "42P07": ({ message }) => {
    const table = /relation "(.+?)"/.exec(message)?.[1] ?? "";
    return { title: `${table} já existe`, text: `Já há uma tabela ou view chamada ${table}.`, tip: "Use outro nome ou apague a existente com DROP." };
  },

  // Outros objetos dependem deste
  "2BP01": ({ message }) => {
    const table = (/(?:table|view|column) ("[^"]+"|\S+)/.exec(message)?.[1] ?? "").replace(/"/g, "");
    return {
      title: `Outras partes do banco dependem de ${table}`,
      text: `Há chaves estrangeiras ou views que usam ${table}, por isso o banco não a apagou.`,
      tip: "Apague primeiro o que depende dela ou use CASCADE no fim do DROP, com cuidado."
    };
  }
};

function invalidValue(message: string): Text | null {
  const match = /invalid input syntax for type (.+?): "(.*)"/.exec(message);
  if (!match) return null;
  const wanted = typeName(match[1]);
  return {
    title: `'${match[2]}' não é ${wanted === "data" || wanted === "hora" ? "uma" : "um valor do tipo"} ${wanted}`,
    text: `O banco esperava ${wanted}, mas recebeu '${match[2]}'.`,
    tip: EXAMPLES[wanted] ?? "Confira o tipo da coluna na lista de tabelas."
  };
}

export function explainError(error: DbError, ctx: ErrorContext): Explanation {
  const start = error.position ? codePointIndex(ctx.sql, error.position - 1) : null;
  const tokens = start === null ? [] : tokenize(ctx.sql);
  const first = tokens.findIndex((t) => t.start <= start! && start! < t.end);
  let last = first;
  // Em tabela.coluna, o Postgres aponta para o começo, mas o nome em questão é o último
  while (last >= 0 && tokens[last + 1]?.text === "." && tokens[last + 2]) last += 2;
  const token = tokens[last];
  const range = start === null ? null : token ? { from: tokens[first].start, to: token.end } : { from: start, to: start };
  const text = error.code ? translators[error.code]?.(error, ctx, token) : null;
  return text
    ? { ...text, range, known: true }
    : {
        title: "O banco não conseguiu executar o comando",
        text: "Este erro ainda não tem uma explicação própria no simulador.",
        tip: "A mensagem original do PostgreSQL, em inglês, pode ajudar.",
        range,
        known: false
      };
}

/** O Postgres conta caracteres; o JavaScript conta unidades UTF-16. Emojis ocupam duas. */
function codePointIndex(text: string, count: number): number {
  let index = 0;
  for (let i = 0; i < count && index < text.length; i++) index += text.codePointAt(index)! > 0xffff ? 2 : 1;
  return index;
}
