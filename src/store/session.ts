// A origem é compartilhada com o Neko Model: todas as chaves levam este prefixo.
const PREFIX = "neko-pg-sim";
const SESSION_KEY = `${PREFIX}:session`;
const EDITOR_KEY = `${PREFIX}:editor`;
const SCRIPTS_KEY = `${PREFIX}:scripts`;
const LOCK = `${PREFIX}:db`;

export const MAX_SCRIPTS = 12;
export const MAX_SCRIPTS_BYTES = 256 * 1024;

export interface ScriptItem {
  id: string;
  name: string;
  text: string;
}

export interface SavedScripts {
  activeId: string;
  items: ScriptItem[];
}

export interface Session {
  /** Nome do banco no IndexedDB, ou null quando está só em memória. */
  db: string | null;
  /** Código do modelo importado, ou null quando o banco foi criado do zero. */
  dsl: string | null;
  /** Tabelas e dados iniciais, usados para restaurar. */
  initialSql: string;
  /** Começo de `initialSql` que cria as tabelas. Falta em trabalhos salvos antes da versão 0.2. */
  ddl?: string;
  exampleId: string | null;
  /** Nome dado pelo aluno ao banco criado do zero. Nos modelos, o nome vem do próprio modelo. */
  title?: string;
}

export const EMPTY_DB_TITLE = "Banco vazio";
export const MAX_DB_TITLE = 60;

/**
 * Limpa o nome digitado para o banco; vazio vira o nome padrão.
 * O Neko Model escapa `"` e `\` no título ao exportar, mas não desfaz o escape ao ler o `.nkm`;
 * por isso `"` vira `'` e `\` sai, e o nome volta igual quando o modelo baixado é reaberto.
 */
export function cleanDbTitle(raw: unknown): string {
  const cleaned = (typeof raw === "string" ? raw : "")
    .replace(/"/g, "'")
    .replace(/\\/g, "")
    .replace(/[\u0000-\u001f\s]+/g, " ")
    .trim()
    .slice(0, MAX_DB_TITLE)
    .trim();
  return cleaned || EMPTY_DB_TITLE;
}

/** Confere se o navegador permite guardar dados. */
export async function canPersist(): Promise<boolean> {
  try {
    localStorage.setItem(`${PREFIX}:test`, "1");
    localStorage.removeItem(`${PREFIX}:test`);
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(`${PREFIX}-test`);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        request.result.close();
        indexedDB.deleteDatabase(`${PREFIX}-test`);
        resolve();
      };
    });
    return true;
  } catch {
    return false;
  }
}

export function loadSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null") as Session | null;
    const validDsl = session?.dsl === null || typeof session?.dsl === "string";
    return session && validDsl && typeof session.initialSql === "string" ? session : null;
  } catch {
    return null;
  }
}

/** Devolve false se o navegador não tiver espaço ou permissão. */
export function saveSession(session: Session): boolean {
  return write(SESSION_KEY, JSON.stringify(session));
}

/** Normaliza um nome de aba para terminar em `.sql` e não colidir com outras abas abertas. */
export function normalizeScriptName(raw: string, existingNames: string[] = [], fallback = "script-1"): string {
  const cleaned = raw
    .replace(/[/\\:*?"<>|\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.sql$/i, "")
    .replace(/^[.\s-]+|[.\s-]+$/g, "")
    .slice(0, 56);
  const stem = cleaned || fallback.replace(/\.sql$/i, "");
  const taken = new Set(existingNames.map((n) => n.toLowerCase()));
  let candidate = `${stem}.sql`;
  let suffix = 2;
  while (taken.has(candidate.toLowerCase())) {
    candidate = `${stem}-${suffix++}.sql`;
  }
  return candidate;
}

export function nextScriptName(existingNames: string[]): string {
  const taken = new Set(existingNames.map((n) => n.toLowerCase()));
  let n = existingNames.length + 1;
  while (taken.has(`script-${n}.sql`)) n++;
  return `script-${n}.sql`;
}

export function scriptsByteLength(items: { text: string }[]): number {
  const encoder = new TextEncoder();
  return items.reduce((sum, item) => sum + encoder.encode(item.text).length, 0);
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function saveScripts(scripts: SavedScripts, storage: StorageLike = localStorage): boolean {
  try {
    storage.setItem(SCRIPTS_KEY, JSON.stringify(scripts));
    try {
      storage.removeItem(EDITOR_KEY);
    } catch {}
    return true;
  } catch {
    return false;
  }
}

/** Lê as abas salvas ou migra o texto único de versões anteriores para `script-1.sql`. */
export function loadScripts(storage: Pick<Storage, "getItem"> = localStorage): SavedScripts {
  try {
    const parsed = JSON.parse(storage.getItem(SCRIPTS_KEY) ?? "null") as SavedScripts | null;
    if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
      const names: string[] = [];
      const items: ScriptItem[] = [];
      for (const raw of parsed.items.slice(0, MAX_SCRIPTS)) {
        if (!raw || typeof raw.id !== "string" || !raw.id || typeof raw.text !== "string") continue;
        const name = normalizeScriptName(typeof raw.name === "string" ? raw.name : "", names, `script-${items.length + 1}`);
        names.push(name);
        items.push({ id: raw.id, name, text: raw.text });
      }
      if (items.length > 0) {
        const activeId = items.some((i) => i.id === parsed.activeId) ? parsed.activeId : items[0].id;
        return { activeId, items };
      }
    }
  } catch {}

  let legacy = "";
  try {
    legacy = storage.getItem(EDITOR_KEY) ?? "";
  } catch {}
  return { activeId: "s1", items: [{ id: "s1", name: "script-1.sql", text: legacy }] };
}

function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const newDbName = () => `${PREFIX}-${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
export const dataDirOf = (db: string | null) => (db ? `idb://${db}` : null);

/** Nome que o PGlite dá ao banco dentro do IndexedDB. */
const storedName = (db: string) => `/pglite/${db}`;

export async function dbExists(db: string): Promise<boolean> {
  if (!indexedDB.databases) return true; // sem como saber: tenta abrir
  return (await indexedDB.databases()).some((d) => d.name === storedName(db));
}

export function deleteDb(db: string): Promise<void> {
  return new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(storedName(db));
    request.onsuccess = request.onerror = request.onblocked = () => resolve();
  });
}

/** Apaga bancos deixados por importações interrompidas. Só chame com a trava da aba. */
export async function deleteOrphans(current: string | null): Promise<void> {
  const all = (await indexedDB.databases?.()) ?? [];
  const orphans = all.flatMap((d) => {
    const name = d.name?.startsWith(storedName(PREFIX)) ? d.name.slice("/pglite/".length) : null;
    return name && name !== current ? [name] : [];
  });
  await Promise.all(orphans.map(deleteDb));
}

/** Garante que só esta aba use o banco. A trava dura até a aba fechar. */
export async function lockTab(waitMs = 1500): Promise<boolean> {
  if (!navigator.locks) return true;
  return new Promise((resolve) => {
    navigator.locks
      // A espera cobre o recarregamento, quando a página anterior ainda está liberando a trava
      .request(LOCK, { signal: AbortSignal.timeout(waitMs) }, () => {
        resolve(true);
        return new Promise(() => {});
      })
      .catch(() => resolve(false));
  });
}
