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

/** Decodifica Base64 de volta para texto UTF-8. Aceita também o alfabeto
 * de URL (`-` e `_`, usado em JWT), sem o `=` do fim e com quebras de linha.
 * Se os bytes não forem texto UTF-8 (uma imagem, um PDF), avisa em vez de
 * mostrar caracteres quebrados (ADR-089). */
export function decodeBase64(input: string): Base64Result {
  const normalized = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  let bytes: Uint8Array;
  try {
    const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
    bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return { ok: false, error: 'Base64 inválido.' };
  }
  try {
    return { ok: true, output: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return {
      ok: false,
      error: 'O conteúdo não é texto (parece ser um arquivo, como imagem ou PDF), por isso não dá para mostrar aqui.',
    };
  }
}
