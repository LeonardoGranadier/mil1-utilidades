export const BASES = [2, 8, 10, 16] as const;
export type Base = (typeof BASES)[number];

const DIGITS: Record<Base, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[\da-f]+$/i };
const PREFIX: Record<Base, string> = { 2: '0b', 8: '0o', 10: '', 16: '0x' };
export const MAX_DIGITS = 1000;

/** Lê um inteiro escrito em uma base, com ou sem prefixo (`0x`, `0b`, `0o`) e
 * com espaços ou `_` entre os algarismos. `BigInt`: `parseInt` arredondava
 * acima de 2^53. */
export function parseInBase(text: string, base: Base): bigint | null {
  const compact = text.replace(/[\s_]/g, '').toLowerCase();
  const negative = compact.startsWith('-');
  let digits = compact.replace(/^[+-]/, '');
  if (PREFIX[base] && digits.startsWith(PREFIX[base])) digits = digits.slice(2);
  if (digits.length > MAX_DIGITS || !DIGITS[base].test(digits)) return null;
  const value = BigInt(PREFIX[base] + digits);
  return negative ? -value : value;
}

export const formatInBase = (value: bigint, base: Base) => value.toString(base).toUpperCase();

/** Binário em grupos de 4 e hexadecimal em grupos de 2, só para a leitura. */
export function groupDigits(text: string, base: Base): string {
  const size = base === 2 ? 4 : base === 16 ? 2 : 0;
  if (!size) return text;
  const [, sign, digits] = /^(-?)(.*)$/.exec(text)!;
  const padded = digits.padStart(Math.ceil(digits.length / size) * size, '0');
  return sign + padded.match(new RegExp(`.{${size}}`, 'g'))!.join(' ');
}
