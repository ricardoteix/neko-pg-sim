import { MAX_DSL_BYTES, ModelError } from "./build";

const DAMAGED = "Este link está incompleto ou danificado. Peça um novo link ou abra o arquivo .nkm.";

/** Lê o modelo de `#/open?in=<base64>`. Devolve null quando o endereço não é um link de modelo. */
export function readModelLink(hash: string): string | null {
  const match = /^#\/open(?:\?(.*))?$/s.exec(hash);
  if (!match) return null;
  let value: string | null;
  try {
    value = new URLSearchParams(match[1] ?? "").get("in");
  } catch {
    value = null;
  }
  if (!value) throw new ModelError(DAMAGED);
  // URLSearchParams troca "+" por espaço; Base64URL usa "-" e "_"
  const base64 = value.replace(/[\r\n\t]/g, "").replace(/[ -]/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (base64.length > (MAX_DSL_BYTES * 4) / 3 + 4) {
    throw new ModelError("O modelo é grande demais. O limite é de 256 KB.");
  }
  try {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ModelError(DAMAGED);
  }
}

/**
 * Link que mostra o modelo no Neko Model, com a opção de abrir no editor de lá.
 * O modelo vai depois do "#", parte do endereço que o navegador não envia ao servidor.
 */
export function nekoModelLink(dsl: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(dsl)) binary += String.fromCharCode(byte);
  const base64url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `https://ricardoteix.github.io/neko-model/#/convert?in=${base64url}&output=SVG&download=false`;
}
