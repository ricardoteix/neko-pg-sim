import { PGlite } from "@electric-sql/pglite";
import { readSchema, runSql } from "./core";
import type { EngineAssets, WorkerReply, WorkerRequest } from "./protocol";
import type { SchemaInfo } from "./types";

let pg: PGlite | null = null;
let schema: SchemaInfo = { tables: [] };

async function open(dataDir: string | null, assets: EngineAssets): Promise<SchemaInfo> {
  pg = await PGlite.create({
    ...(dataDir ? { dataDir } : {}),
    pgliteWasmModule: assets.pglite,
    initdbWasmModule: assets.initdb,
    fsBundle: assets.data
  });
  schema = await readSchema(pg);
  return schema;
}

async function handle(request: WorkerRequest): Promise<unknown> {
  if (request.op === "open") return open(request.dataDir, request.assets);
  if (!pg) throw new Error("Banco fechado");
  if (request.op === "run") {
    const outcome = await runSql(pg, request.sql, schema, request.track);
    schema = outcome.schema;
    return outcome;
  }
  await pg.close();
  pg = null;
  return null;
}

let queue: Promise<void> = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  queue = queue.then(async () => {
    let reply: WorkerReply;
    try {
      reply = { id: data.id, ok: true, value: await handle(data) };
    } catch (error) {
      reply = { id: data.id, ok: false, message: error instanceof Error ? error.message : String(error) };
    }
    self.postMessage(reply);
  });
};
