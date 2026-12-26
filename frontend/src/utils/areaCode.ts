/** DDD de um texto com só o código ou um telefone com DDD, com ou sem "+55" e
 * zero na frente. `null` se não der para saber. */
export function parseAreaCode(text: string): number | null {
  if (/[^\d\s()+.-]/.test(text)) return null;
  let digits = text.replace(/\D/g, '');
  // 55 também é um DDD (Santa Maria, RS): só é o país se sobrar um telefone.
  if (digits.length >= 12 && digits.startsWith('55')) digits = digits.slice(2);
  digits = digits.replace(/^0/, '');
  return [2, 10, 11].includes(digits.length) ? Number(digits.slice(0, 2)) : null;
}
