export type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';

export const HASH_ALGORITHMS: HashAlgorithm[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

/** Hash de texto via Web Crypto nativa (`SubtleCrypto`) — sem biblioteca.
 * MD5 não é suportado pela Web Crypto (removido por ser criptograficamente
 * quebrado) e não é oferecido aqui de propósito. */
export async function hashText(input: string, algorithm: HashAlgorithm): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
