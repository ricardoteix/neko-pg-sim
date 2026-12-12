import type { ColumnInfo } from "../engine/types";
import type { Random } from "./random";

export interface ValueContext {
  table: string;
  column: ColumnInfo;
  /** Número da linha, a partir de 0. */
  row: number;
  /** Tentativa atual: aumenta quando o valor anterior repetiu algo que deve ser único. */
  attempt: number;
  /** O valor precisa ser diferente dos demais. */
  unique: boolean;
  /** Nome de pessoa já sorteado para a linha, usado também no e-mail. */
  person: string;
  random: Random;
}

const FIRST = ["Ana", "Bruno", "Carla", "Davi", "Elisa", "Fábio", "Gabriela", "Hugo", "Inês", "João", "Karen", "Lucas", "Marina", "Nélson", "Olívia", "Paulo", "Renata", "Sérgio", "Tânia", "Vitor"];
const LAST = ["Almeida", "Barbosa", "Cardoso", "Duarte", "Esteves", "Ferreira", "Gomes", "Holanda", "Lopes", "Martins", "Nogueira", "Oliveira", "Pereira", "Ribeiro", "Santos", "Teixeira"];
const CITIES = ["Recife", "Olinda", "Salvador", "Fortaleza", "Natal", "Belém", "Manaus", "Curitiba", "Goiânia", "Vitória"];
const STATES = ["PE", "BA", "CE", "RN", "PA", "AM", "PR", "GO", "ES", "SP"];
const STREETS = ["Rua das Flores", "Rua do Sol", "Avenida Central", "Travessa da Paz", "Rua Nova", "Alameda dos Ipês"];
const DISTRICTS = ["Centro", "Boa Vista", "Jardim Alegre", "Vila Nova", "São José"];
const COLORS = ["azul", "branco", "cinza", "preto", "verde", "vermelho"];

const PEOPLE = /pessoa|cliente|colaborador|funcionari|alun|professor|autor|paciente|medic|dependente|usuari|empregad|vendedor|gerente|motorista|hospede|socio|person|customer|employee|student|teacher|author|patient|user|doctor/;
const CATALOG: [RegExp, string[]][] = [
  [/produto|product|item/, ["Caderno", "Caneta azul", "Mochila", "Garrafa térmica", "Fone de ouvido", "Luminária", "Teclado", "Mouse", "Cadeira", "Agenda"]],
  [/categoria|category/, ["Papelaria", "Informática", "Casa", "Esporte", "Livros", "Brinquedos", "Moda", "Alimentos", "Beleza", "Jardim"]],
  [/departamento|depto|setor|department/, ["Vendas", "Logística", "Tecnologia", "Marketing", "Financeiro", "Compras", "Jurídico", "Suporte", "Qualidade", "Pesquisa"]],
  [/curso|course/, ["Administração", "Enfermagem", "Engenharia Civil", "História", "Letras", "Matemática", "Pedagogia", "Física", "Química", "Design"]],
  [/disciplina|materia|subject/, ["Banco de Dados", "Algoritmos", "Redes", "Cálculo", "Estatística", "Ética", "Português", "Inglês", "Lógica", "Projeto"]],
  [/livro|book/, ["O Jardim Azul", "Noites de Inverno", "A Última Ponte", "Cartas ao Mar", "O Relojoeiro", "Terra Distante", "Vozes do Rio", "A Casa Amarela", "Mapa das Nuvens", "Sol de Março"]],
  [/cidade|city/, CITIES],
  [/funcao|cargo|role/, ["Gerente", "Analista", "Assistente", "Vendedor", "Coordenador", "Técnico", "Diretor", "Estagiário", "Supervisor", "Consultor"]]
];

export const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const personName = (random: Random) => `${random.pick(FIRST)} ${random.pick(LAST)}`;

const pad = (n: number, size: number) => String(n).padStart(size, "0");
const addDays = (base: string, days: number) => {
  const date = new Date(`${base}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** Produz o valor em texto, ou null quando o tipo não tem regra. */
export function makeValue(ctx: ValueContext): string | null {
  const type = ctx.column.type;
  const name = plain(ctx.column.name);
  const { random, row, attempt } = ctx;

  const numeric = /^numeric(?:\((\d+),(\d+)\))?$/.exec(type);
  if (numeric || type === "real" || type === "double precision") return makeDecimal(ctx, name, numeric);
  if (/^(smallint|integer|bigint)$/.test(type)) {
    if (type === "bigint" && /cpf/.test(name)) return fakeCpf(random);
    if (type === "bigint" && /cnpj/.test(name)) return fakeCnpj(random);
    if (ctx.unique) return String(row + 1 + attempt);
    if (ctx.column.isPk) return String(attempt + 1); // parte de PK composta: 1, 2, 3 para cada pai
    if (/(^|_)(ano|year)/.test(name)) return String(random.int(2015, 2025));
    if (/idade|(^|_)age/.test(name)) return String(random.int(18, 70));
    if (/estoque|stock/.test(name)) return String(random.int(0, 80));
    if (/nota|grade/.test(name)) return String(random.int(4, 10));
    return String(random.int(1, 10));
  }
  if (type === "boolean") return random.next() < 0.6 ? "true" : "false";
  if (type === "date" || type.startsWith("timestamp")) {
    const birth = /nasc|birth/.test(name);
    const day = birth ? addDays("1960-01-01", random.int(0, 17000)) : addDays("2024-01-01", random.int(0, 730));
    return type === "date" ? day : `${day} ${pad(random.int(8, 18), 2)}:${pad(random.int(0, 59), 2)}:00`;
  }
  if (type.startsWith("time")) return `${pad(random.int(8, 18), 2)}:${pad(random.int(0, 11) * 5, 2)}:00`;
  if (type === "uuid") return `00000000-0000-4000-8000-${pad(random.int(0, 0xffffff), 8)}${pad(row * 100 + attempt, 4)}`;
  if (type === "json" || type === "jsonb") return `{"exemplo": ${row + 1}}`;
  if (type === "bytea") return `\\x${pad(row + 1 + attempt * 10, 4)}`;

  const text = /^(character varying|character|text)(?:\((\d+)\))?$/.exec(type);
  if (!text) return null;
  const size = text[2] ? Number(text[2]) : text[1] === "character" ? 1 : Infinity;
  return fit(makeText(ctx, name, size), size, ctx);
}

function makeDecimal(ctx: ValueContext, name: string, numeric: RegExpExecArray | null): string {
  const scale = numeric?.[2] ? Number(numeric[2]) : 2;
  const limit = numeric?.[1] ? 10 ** (Number(numeric[1]) - scale) : Infinity;
  if (ctx.unique || ctx.column.isPk) return String((ctx.row + 1 + ctx.attempt) % limit);
  const [low, high] = /salari|salary/.test(name)
    ? [1800, 9500]
    : /nota|grade|score/.test(name)
      ? [4, 10]
      : /peso|weight|altura|height/.test(name)
        ? [1, 30]
        : [10, 500];
  const max = Math.min(high, limit - 1);
  const min = Math.min(low, max);
  return (min + ctx.random.next() * (max - min)).toFixed(Math.min(scale, 2));
}

/** Corta no tamanho da coluna e diferencia valores que precisam ser únicos. */
function fit(value: string, size: number, { unique, attempt, row }: ValueContext): string {
  if (!unique || attempt === 0) return value.slice(0, size).trimEnd() || "x";
  if (size < 3) return String.fromCharCode(65 + ((row + attempt) % 26)).repeat(size);
  const at = value.indexOf("@");
  const suffix = String(row + attempt);
  if (at > 0 && value.length + suffix.length <= size) return `${value.slice(0, at)}${suffix}${value.slice(at)}`;
  if (at > 0) return `${suffix}${value.slice(at)}`.slice(0, size);
  return `${value.slice(0, size - suffix.length - 1)} ${suffix}`;
}

function makeText(ctx: ValueContext, name: string, size: number): string {
  const { random, row, attempt } = ctx;
  const table = plain(ctx.table);
  const has = (pattern: RegExp) => pattern.test(name);

  if (has(/e_?mail/)) return email(ctx.person, size);
  if (has(/cpf/)) {
    const cpf = fakeCpf(random);
    return size >= 14 ? cpf.replace(/(...)(...)(...)(..)/, "$1.$2.$3-$4") : cpf;
  }
  if (has(/cnpj/)) {
    const cnpj = fakeCnpj(random);
    return size >= 18 ? cnpj.replace(/(..)(...)(...)(....)(..)/, "$1.$2.$3/$4-$5") : cnpj;
  }
  if (has(/telefone|celular|fone|whats|phone|mobile/)) {
    const line = pad(random.int(0, 9999), 4);
    return size >= 15 ? `(00) 90000-${line}` : `0090000${line}`;
  }
  if (has(/senha|password/)) return "senha-de-exemplo";
  if (has(/^uf$|estado|^state/)) return size >= 2 ? random.pick(STATES) : "P";
  if (has(/cidade|city|naturalidade/)) return random.pick(CITIES);
  if (has(/bairro|district/)) return random.pick(DISTRICTS);
  if (has(/(^|_)cep|zip/)) return size >= 9 ? `00000-${pad(random.int(0, 999), 3)}` : `00000${pad(random.int(0, 999), 3)}`;
  if (has(/endereco|rua|logradouro|address|street/)) return `${random.pick(STREETS)}, ${random.int(1, 900)}`;
  if (has(/placa|plate/)) return `AAA0${random.pick(["A", "B", "C"])}${pad((row + attempt) % 100, 2)}`;
  if (has(/(^|_)cor($|_)|color/)) return random.pick(COLORS);
  if (has(/sexo|genero|gender/)) {
    return size === 1 ? random.pick(["F", "M"]) : random.pick(["feminino", "masculino", "outro"]);
  }
  if (has(/status|situacao/)) return random.pick(["ativo", "inativo", "pendente"]);
  if (has(/parentesco/)) return random.pick(["filho", "filha", "cônjuge"]);
  if (has(/turno|shift/)) return random.pick(["manhã", "tarde", "noite"]);
  if (has(/site|url|link/)) return `https://exemplo.com/${row + 1}`;
  if (has(/codigo|sigla|matricula|rastreio|code|isbn|numero/)) {
    return `${table.slice(0, 2).toUpperCase()}${pad(row + 1 + attempt * 10, 4)}`;
  }
  if (has(/apelido|nickname/)) return ctx.person.split(" ")[0];
  if (has(/descricao|observa|comentario|description|notes?$/)) return `Texto de exemplo ${row + 1}`;
  if (has(/tipo|type|nivel|level/)) {
    const option = random.pick(["A", "B", "C"]);
    return size === 1 ? option : `${ctx.column.name} ${option}`;
  }
  if (has(/nome|name|titulo|title/)) {
    const subject = `${name.replace(/nome|name|titulo|title/g, "")} ${table}`;
    if (PEOPLE.test(subject)) return ctx.person;
    const options = CATALOG.find(([pattern]) => pattern.test(subject))?.[1];
    return options ? options[row % options.length] : `${ctx.table} ${row + 1}`;
  }
  if (size === 1) return random.pick(["A", "B", "C"]);
  return `${ctx.column.name} ${row + 1}`;
}

function email(person: string, size: number): string {
  const user = plain(person).replace(/[^a-z]+/g, ".");
  return `${user.slice(0, Math.max(1, size - "@exemplo.com".length))}@exemplo.com`;
}

const CPF_WEIGHTS = [10, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function checkDigit(digits: string, weights: number[]): number {
  const rest = weights.reduce((total, weight, i) => total + Number(digits[i]) * weight, 0) % 11;
  return rest < 2 ? 0 : 11 - rest;
}

function isValidDocument(value: string, weights: number[], extraWeight: number): boolean {
  const base = value.slice(0, weights.length);
  const first = checkDigit(base, weights);
  return value.slice(weights.length) === `${first}${checkDigit(base + first, [extraWeight, ...weights])}`;
}
export const isValidCpf = (cpf: string) => isValidDocument(cpf, CPF_WEIGHTS, 11);
export const isValidCnpj = (cnpj: string) => isValidDocument(cnpj, CNPJ_WEIGHTS, 6);

/** Documentos com o primeiro dígito verificador trocado: nunca são válidos. */
function fakeCpf(random: Random): string {
  const base = String(random.int(100_000_000, 999_999_999));
  return `${base}${(checkDigit(base, CPF_WEIGHTS) + 1) % 10}0`;
}
function fakeCnpj(random: Random): string {
  const base = `${random.int(10_000_000, 99_999_999)}0001`;
  return `${base}${(checkDigit(base, CNPJ_WEIGHTS) + 1) % 10}0`;
}
