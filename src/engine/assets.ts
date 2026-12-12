import dataUrl from "@electric-sql/pglite/pglite.data?url";
import initdbUrl from "@electric-sql/pglite/initdb.wasm?url";
import pgliteUrl from "@electric-sql/pglite/pglite.wasm?url";
import type { EngineAssets } from "./protocol";

declare const __ASSET_SIZES__: Record<string, number>;

let loading: Promise<EngineAssets> | null = null;

/** Baixa o Postgres uma vez por visita e informa o progresso de 0 a 1. */
export function loadAssets(onProgress: (ratio: number) => void = () => {}): Promise<EngineAssets> {
  loading ??= download(onProgress).catch((error) => {
    loading = null; // permite tentar de novo
    throw error;
  });
  return loading;
}

async function download(onProgress: (ratio: number) => void): Promise<EngineAssets> {
  const total = Object.values(__ASSET_SIZES__).reduce((a, b) => a + b, 0);
  let received = 0;
  const get = async (url: string): Promise<Blob> => {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error(`Falha ao baixar o banco de dados (${response.status})`);
    const chunks: BlobPart[] = [];
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      onProgress(Math.min(received / total, 1));
    }
    return new Blob(chunks);
  };
  const [pglite, initdb, data] = await Promise.all([get(pgliteUrl), get(initdbUrl), get(dataUrl)]);
  return {
    pglite: await WebAssembly.compile(await pglite.arrayBuffer()),
    initdb: await WebAssembly.compile(await initdb.arrayBuffer()),
    data
  };
}
