// A origem é compartilhada com o Neko Model: todas as chaves levam este prefixo.
const PREFIX = "neko-pg-sim";
const SESSION_KEY = `${PREFIX}:session`;
const EDITOR_KEY = `${PREFIX}:editor`;
const LOCK = `${PREFIX}:db`;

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

export const saveEditor = (text: string): boolean => write(EDITOR_KEY, text);

export function loadEditor(): string {
  try {
    return localStorage.getItem(EDITOR_KEY) ?? "";
  } catch {
    return "";
  }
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
