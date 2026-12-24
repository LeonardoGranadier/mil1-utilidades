/** Número em formato internacional, só dígitos, como o wa.me exige — ou
 * `null` se não der para entender. Sem "+", assume Brasil. */
export function normalizeWhatsappNumber(raw: string): string | null {
  const text = raw.trim();
  if (!/^\+?[\d()\-.\s]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, '');

  if (text.startsWith('+') && !digits.startsWith('55')) {
    // E.164: até 15 dígitos, e código de país nunca começa com zero.
    return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
  }

  const withoutZero = digits.replace(/^0/, '');
  const national = /^55\d{10,11}$/.test(withoutZero) ? withoutZero.slice(2) : withoutZero;
  // DDD + celular (9 dígitos) ou fixo (8), que o WhatsApp Business aceita.
  return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(national) ? `55${national}` : null;
}

export function buildWhatsappLink(rawNumber: string, message: string): string | null {
  const number = normalizeWhatsappNumber(rawNumber);
  if (!number) return null;
  // Metade de um emoji cortado faria o `encodeURIComponent` lançar erro.
  const text = message.trim().replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '');
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
