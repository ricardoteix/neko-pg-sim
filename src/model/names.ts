import type { LogicalAST } from "./neko";
import type { SchemaInfo } from "../engine/types";

/**
 * O Postgres guarda nomes sem aspas em minúsculas (Pessoa vira pessoa).
 * Aqui recuperamos a grafia do modelo, que é a que o aluno conhece.
 */
export class Names {
  private original = new Map<string, string>();

  constructor(identifiers: Iterable<string> = []) {
    for (const id of identifiers) this.original.set(id.toLowerCase(), id);
  }

  static fromModel(ast: LogicalAST): Names {
    const items = [...ast.tables, ...(ast.views ?? [])];
    return new Names(items.flatMap((t) => [...t.columns.map((c) => c.name), t.id]));
  }

  show(name: string): string {
    return this.original.get(name) ?? name;
  }

  /** Nome para escrever em SQL: com aspas só quando o banco exigir. */
  sql(item: { name: string; ident: string }): string {
    return item.ident === item.name ? this.show(item.name) : item.ident;
  }
}

/** Encontra o nome existente mais parecido, tolerando plural, acento e erro de digitação. */
export function closest(wanted: string, options: Iterable<string>): string | null {
  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const target = plain(wanted);
  const limit = Math.max(1, Math.floor(target.length / 3));
  let best: string | null = null;
  let bestDistance = limit + 1;
  for (const option of options) {
    const distance = editDistance(target, plain(option));
    if (distance < bestDistance) [best, bestDistance] = [option, distance];
  }
  return best;
}

/** Distância de edição em que trocar duas letras vizinhas de lugar (FORM, FROM) conta como um erro só. */
function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i][j - 1] + 1, d[i - 1][j] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

export const tableByName = (schema: SchemaInfo, name: string) => schema.tables.find((t) => t.name === name);
