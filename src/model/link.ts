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

function toBase64Url(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Nos dois links, o modelo vai depois do "#", parte do endereço que o navegador não envia ao servidor.

/** Link que mostra o modelo no Neko Model, com a opção de abrir no editor de lá. */
export const nekoModelLink = (dsl: string): string =>
  `https://ricardoteix.github.io/neko-model/#/convert?in=${toBase64Url(dsl)}&output=SVG&download=false`;

/** Link que abre o modelo no simulador. `page` é o endereço da página, sem o "#". */
export const simulatorLink = (page: string, dsl: string): string => `${page}#/open?in=${toBase64Url(dsl)}`;
