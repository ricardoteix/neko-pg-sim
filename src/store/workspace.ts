import { loadAssets } from "../engine/assets";
import { Engine } from "../engine/client";
import { buildModel, explainCreationError, ModelError, type BuiltModel } from "../model/build";
import type { Example } from "../model/examples";
import { generateSeed, refreshViews } from "../seed/generate";
import { cleanDbTitle, dataDirOf, dbExists, deleteDb, newDbName, saveSession, type Session } from "./session";

export type Source =
  | { dsl: string; example: Example }
  | { dsl: string; example: null; fill: boolean }
  | { dsl: null; example: null; title?: string };

/** O banco salvo sumiu ou não abre. O modelo e o texto do editor continuam disponíveis. */
export class LostDatabaseError extends Error {}

/** O modelo aberto, seu banco e as operações que trocam um pelo outro. */
export class Workspace {
  private constructor(
    public session: Session,
    public model: BuiltModel | null,
    public engine: Engine | null
  ) {}

  /** Cria um banco novo a partir do modelo ou completamente vazio. Não mexe em nenhum banco existente. */
  static async create(source: Source, persist: boolean): Promise<{ workspace: Workspace; notices: string[] }> {
    if (source.dsl === null) {
      const { engine, db } = await newDatabase(persist);
      const session: Session = { db, dsl: null, initialSql: "", ddl: "", exampleId: null, title: cleanDbTitle(source.title) };
      return { workspace: new Workspace(session, null, engine), notices: [] };
    }
    const model = buildModel(source.dsl);
    const notices = [...model.notices];
    const { engine, db } = await newDatabase(persist);
    try {
      const created = await engine.exec(model.ddl);
      if (created.error) throw explainCreationError(created.error, model.ast);

      const statements = [model.ddl];
      if (source.example) {
        const seeded = await engine.exec(source.example.seed);
        if (seeded.error) throw new ModelError("Os dados do exemplo não puderam ser criados.", seeded.error.message);
        statements.push(source.example.seed);
      } else if (source.fill) {
        const { sql, empty } = await fillTables(engine);
        statements.push(...sql);
        if (empty.length) {
          notices.push(`Não foi possível criar dados fictícios para: ${empty.join(", ")}. Essas tabelas começam vazias.`);
        }
      }
      const refresh = refreshViews(engine.schema);
      if (refresh) {
        await engine.exec(refresh);
        statements.push(refresh);
      }
      const session: Session = {
        db,
        dsl: source.dsl,
        initialSql: statements.join("\n"),
        ddl: model.ddl,
        exampleId: source.example?.id ?? null
      };
      return { workspace: new Workspace(session, model, engine), notices };
    } catch (error) {
      await discard(engine, db);
      throw error;
    }
  }

  /** Abre o trabalho salvo. O banco só é aberto em seguida, por `reopen`. */
  static restore(session: Session): Workspace {
    return new Workspace(session, session.dsl === null ? null : buildModel(session.dsl), null);
  }

  /** Reabre o banco depois de recarregar a página ou de interromper uma consulta. */
  async reopen(): Promise<void> {
    const { db } = this.session;
    this.engine = null;
    if (!db) return this.reset();
    if (!(await dbExists(db))) throw new LostDatabaseError();
    try {
      this.engine = await Engine.open(dataDirOf(db), await loadAssets());
    } catch (error) {
      throw new LostDatabaseError(error instanceof Error ? error.message : String(error));
    }
  }

  /** Volta às tabelas e aos dados iniciais, em um banco novo. */
  async reset(persist = this.session.db !== null): Promise<void> {
    const { engine, db } = await newDatabase(persist);
    if (this.session.initialSql.trim()) {
      const outcome = await engine.exec(this.session.initialSql);
      if (outcome.error) {
        await discard(engine, db);
        throw new Error(outcome.error.message);
      }
    }
    const old = { engine: this.engine, db: this.session.db };
    this.engine = engine;
    this.session = { ...this.session, db };
    if (db) saveSession(this.session);
    await discard(old.engine, old.db);
  }

  /** Encerra e apaga o banco deste trabalho. */
  dispose(): Promise<void> {
    return discard(this.engine, this.session.db);
  }
}

async function newDatabase(persist: boolean): Promise<{ engine: Engine; db: string | null }> {
  const db = persist ? newDbName() : null;
  return { engine: await Engine.open(dataDirOf(db), await loadAssets()), db };
}

async function discard(engine: Engine | null, db: string | null): Promise<void> {
  await engine?.close();
  if (db) await deleteDb(db);
}

async function fillTables(engine: Engine): Promise<{ sql: string[]; empty: string[] }> {
  const seed = generateSeed(engine.schema);
  const sql: string[] = [];
  const empty = [...seed.skipped];
  for (const item of seed.tables) {
    const outcome = await engine.exec(item.sql); // se falhar, as dependentes falham também e ficam vazias
    if (outcome.error) empty.push(item.table);
    else sql.push(item.sql);
  }
  return { sql, empty };
}
