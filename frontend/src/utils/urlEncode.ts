export type UrlEncodeResult = { ok: true; output: string } | { ok: false; error: string };

export function encodeUrlText(input: string): UrlEncodeResult {
  return { ok: true, output: encodeURIComponent(input) };
}

export function decodeUrlText(input: string): UrlEncodeResult {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return { ok: false, error: 'Texto codificado inválido (sequência % malformada).' };
  }
}
