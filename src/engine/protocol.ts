export interface EngineAssets {
  pglite: WebAssembly.Module;
  initdb: WebAssembly.Module;
  data: Blob;
}

type Request =
  | { op: "open"; dataDir: string | null; assets: EngineAssets }
  | { op: "run"; sql: string; track: boolean }
  | { op: "close" };

export type WorkerRequest = Request & { id: number };
export type EngineRequest = Request;
export type WorkerReply = { id: number; ok: true; value: unknown } | { id: number; ok: false; message: string };
