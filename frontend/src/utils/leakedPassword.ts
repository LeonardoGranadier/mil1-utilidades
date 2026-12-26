export async function sha1Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Procura o final do hash na resposta (`SUFIXO:CONTAGEM` por linha).
 * Linhas de preenchimento vêm com contagem 0, o mesmo que não encontrada. */
export function countInRange(body: string, suffix: string): number {
  for (const line of body.split('\n')) {
    const [candidate, count] = line.trim().split(':');
    if (candidate === suffix) return Number(count) || 0;
  }
  return 0;
}
