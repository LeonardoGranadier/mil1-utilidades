export type UrlEncodeResult = { ok: true; output: string } | { ok: false; error: string };

export function encodeUrlText(input: string): UrlEncodeResult {
  try {
    return { ok: true, output: encodeURIComponent(input) };
  } catch {
    // Metade de um emoji, comum em texto cortado ao meio.
    return { ok: false, error: 'O texto tem um caractere quebrado, como um emoji cortado ao meio.' };
  }
}

export function decodeUrlText(input: string): UrlEncodeResult {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return { ok: false, error: 'Texto codificado inválido (sequência % malformada).' };
  }
}
