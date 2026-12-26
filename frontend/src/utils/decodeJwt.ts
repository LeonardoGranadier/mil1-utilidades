import { formatJson } from './formatJson';

export type DecodeJwtResult =
  | { ok: true; header: string; payload: string; signature: string }
  | { ok: false; error: string };

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** `formatJson` e não `JSON.stringify`, que arredondava IDs grandes (ADR-127). */
function readPart(segment: string): string {
  const result = formatJson(base64UrlDecode(segment));
  if (!result.ok) throw new Error(result.error);
  return result.output;
}

/** Decodifica um JWT (header + payload) — só decodifica, NÃO verifica a
 * assinatura (isso exigiria a chave secreta/pública, que não faz sentido
 * pedir numa ferramenta client-side). Deixar isso claro na UI é essencial:
 * um JWT decodificado aqui pode ter sido adulterado. */
export function decodeJwt(token: string): DecodeJwtResult {
  const parts = token.trim().replace(/^bearer\s+/i, '').split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'Um JWT tem 3 partes separadas por ponto (header.payload.assinatura).' };
  }

  try {
    const header = readPart(parts[0]);
    const payload = readPart(parts[1]);
    return { ok: true, header, payload, signature: parts[2] };
  } catch {
    return { ok: false, error: 'Não foi possível decodificar — token corrompido ou não é um JWT.' };
  }
}
