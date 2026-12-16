import type { Session } from "./session";

export type InitialSql = "all" | "ddl" | "data";

/** Separa a criação dos dados. Devolve null em trabalhos antigos nos quais não dá para saber onde uma acaba. */
export function splitInitialSql(session: Session, modelDdl: string): { ddl: string; data: string } | null {
  const ddl = session.ddl ?? modelDdl;
  if (!session.initialSql.startsWith(ddl)) return null;
  return { ddl: ddl.trim(), data: session.initialSql.slice(ddl.length).trim() };
}

export const hasRows = (sql: string) => /^\s*INSERT\s/im.test(sql);

const CONTENTS: Record<InitialSql, [string, string]> = {
  all: ["criação das tabelas e dados iniciais", "Execute em um banco PostgreSQL vazio."],
  ddl: ["só a criação das tabelas, sem dados", "Execute em um banco PostgreSQL vazio."],
  data: ["só os dados iniciais", "Execute depois do arquivo de criação das tabelas."]
};

/** Arquivo para outro PostgreSQL, com um aviso do que contém. */
export function initialSqlFile(kind: InitialSql, title: string, sql: string): string {
  const [content, how] = CONTENTS[kind];
  return `-- Modelo: ${title.replace(/\s+/g, " ").trim()}
-- Conteúdo: ${content}.
-- Não inclui as mudanças feitas no Neko PG Sim.
-- ${how}

SET client_encoding = 'UTF8';

${sql.trim()}
`;
}

/** Nome de arquivo simples, aceito em qualquer sistema. */
export function fileName(title: string): string {
  const name = title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return name || "modelo";
}

/** Reúne todos os scripts abertos em um único arquivo `.sql`, na ordem das abas. */
export function combineScriptsFile(title: string, scripts: { name: string; text: string }[]): string {
  const cleanTitle = title.replace(/\s+/g, " ").trim() || "Banco vazio";
  const sections = scripts.map(({ name, text }) => {
    const cleanName = name.replace(/\s+/g, " ").trim();
    const body = text.trim();
    return `-- ========================================\n-- Script: ${cleanName}\n-- ========================================\n\n${body || "-- (script vazio)"}\n`;
  });
  return `-- Trabalho: ${cleanTitle}\n-- Scripts reunidos na ordem das abas.\n\n${sections.join("\n")}`;
}
