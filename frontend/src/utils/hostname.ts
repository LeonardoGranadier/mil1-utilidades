/** Nome de domínio a partir do que a pessoa colou: aceita endereço completo e
 * acentos (viram punycode). `null` se não for um domínio. */
export function parseHostname(text: string): string | null {
  const clean = text.trim().replace(/^[a-z][a-z\d+.-]*:\/\//i, '');
  if (clean === '' || /[\s@]/.test(clean)) return null;
  try {
    const host = new URL(`http://${clean}`).hostname.replace(/\.$/, '');
    const labels = host.split('.');
    const valid = labels.length >= 2 && host.length <= 253 && labels.every((label) => /^[a-z\d_]([a-z\d_-]{0,61}[a-z\d_])?$/.test(label));
    // O final nunca é só número: seria um IP.
    return valid && !/^\d+$/.test(labels[labels.length - 1]) ? host : null;
  } catch {
    return null;
  }
}
