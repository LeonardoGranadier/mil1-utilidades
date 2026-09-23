export type Base64Result = { ok: true; output: string } | { ok: false; error: string };

/** Codifica texto (UTF-8) em Base64 — `btoa` sozinho só aceita Latin-1,
 * por isso passa primeiro por `TextEncoder` para suportar acentos/emoji. */
export function encodeBase64(input: string): Base64Result {
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return { ok: true, output: btoa(binary) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Não foi possível codificar.' };
  }
}

/** Decodifica Base64 de volta para texto UTF-8. */
export function decodeBase64(input: string): Base64Result {
  try {
    const binary = atob(input.trim());
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return { ok: true, output: new TextDecoder().decode(bytes) };
  } catch {
    return { ok: false, error: 'Base64 inválido.' };
  }
}
