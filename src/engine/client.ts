import { TIME_LIMIT_MS } from "./limits";
import type { EngineAssets, EngineRequest, WorkerReply } from "./protocol";
import type { RunOutcome, SchemaInfo } from "./types";

export class InterruptedError extends Error {
  constructor(public readonly reason: "timeout" | "user") {
    super(reason === "timeout" ? "Tempo limite atingido" : "Interrompido");
  }
}

interface Pending {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

/** Conversa com um Postgres que roda em um worker. Depois de `terminate`, crie outro com `Engine.open`. */
export class Engine {
  private worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  private pending = new Map<number, Pending>();
  private nextId = 1;
  schema: SchemaInfo = { tables: [] };

  private constructor(public readonly dataDir: string | null) {
    this.worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      const waiting = this.pending.get(data.id);
      this.pending.delete(data.id);
      if (data.ok) waiting?.resolve(data.value);
      else waiting?.reject(new Error(data.message));
    };
    this.worker.onerror = (event) => this.fail(new Error(event.message || "O banco de dados parou de responder"));
  }

  /** `dataDir` nulo cria um banco só em memória. */
  static async open(dataDir: string | null, assets: EngineAssets): Promise<Engine> {
    const engine = new Engine(dataDir);
    try {
      engine.schema = (await engine.send({ op: "open", dataDir, assets })) as SchemaInfo;
      return engine;
    } catch (error) {
      engine.terminate("user");
      throw error;
    }
  }

  /** Executa sem tempo limite, para criar tabelas e dados. Lança o erro do banco como resultado normal. */
  async exec(sql: string): Promise<RunOutcome> {
    const outcome = (await this.send({ op: "run", sql, track: false })) as RunOutcome;
    this.schema = outcome.schema;
    return outcome;
  }

  /** Executa o SQL do aluno. Se passar do tempo, o worker é encerrado e a promessa falha com InterruptedError. */
  async run(sql: string, track: boolean, limitMs = TIME_LIMIT_MS): Promise<RunOutcome> {
    const timer = setTimeout(() => this.terminate("timeout"), limitMs);
    try {
      const outcome = (await this.send({ op: "run", sql, track })) as RunOutcome;
      this.schema = outcome.schema;
      return outcome;
    } finally {
      clearTimeout(timer);
    }
  }

  async close(): Promise<void> {
    await this.send({ op: "close" }).catch(() => {});
    this.worker.terminate();
  }

  terminate(reason: "timeout" | "user"): void {
    this.worker.terminate();
    this.fail(new InterruptedError(reason));
  }

  private fail(error: Error): void {
    for (const waiting of this.pending.values()) waiting.reject(error);
    this.pending.clear();
  }

  private send(request: EngineRequest): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ ...request, id });
    });
  }
}
