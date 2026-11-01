/** Código de barras de boleto (ITF, 44 dígitos) → linha digitável (ADR-087).
 *
 * Regras da FEBRABAN:
 * - **Boleto bancário** (não começa com 8): DV geral na 5ª posição pelo
 *   módulo 11; a linha digitável tem 5 campos e 47 dígitos, e os 3
 *   primeiros campos levam um DV pelo módulo 10.
 * - **Arrecadação** (contas de consumo, tributos; começa com 8): DV geral
 *   na 4ª posição; a linha tem 4 blocos de 11 dígitos + DV (48 dígitos). O
 *   3º dígito diz o módulo: 6 ou 7 → módulo 10; 8 ou 9 → módulo 11.
 *
 * Todos os DVs são conferidos: um código lido errado (ou que não é boleto)
 * devolve `null` em vez de uma linha digitável inválida. O vencimento NÃO é
 * calculado — o fator de vencimento recomeçou em 22/02/2025 e não há como
 * validar a regra com boletos reais aqui. */

export type Boleto =
  | { kind: 'bancario'; barcode: string; digitableLine: string; bankCode: string; amount: number | null }
  | { kind: 'arrecadacao'; barcode: string; digitableLine: string; amount: number | null };

function digitsOf(text: string): number[] {
  return [...text].map(Number);
}

/** Módulo 10: da direita para a esquerda, pesos 2,1,2,1…; produto com dois
 * dígitos soma os dígitos (ex.: 16 → 1+6). */
export function mod10(text: string): number {
  let sum = 0;
  digitsOf(text)
    .reverse()
    .forEach((digit, i) => {
      const product = digit * (i % 2 === 0 ? 2 : 1);
      sum += product > 9 ? product - 9 : product;
    });
  return (10 - (sum % 10)) % 10;
}

/** Soma do módulo 11: da direita para a esquerda, pesos 2 a 9, repetindo. */
function mod11Sum(text: string): number {
  return digitsOf(text)
    .reverse()
    .reduce((sum, digit, i) => sum + digit * (2 + (i % 8)), 0);
}

/** Módulo 11 do DV geral do boleto bancário: resultado 0, 10 ou 11 vira 1. */
export function mod11Bancario(text: string): number {
  const dv = 11 - (mod11Sum(text) % 11);
  return dv === 0 || dv === 10 || dv === 11 ? 1 : dv;
}

/** Módulo 11 da arrecadação: resto 0 ou 1 vira DV 0. */
export function mod11Arrecadacao(text: string): number {
  const rest = mod11Sum(text) % 11;
  return rest === 0 || rest === 1 ? 0 : 11 - rest;
}

function parseBancario(barcode: string): Boleto | null {
  const withoutDv = barcode.slice(0, 4) + barcode.slice(5);
  if (Number(barcode[4]) !== mod11Bancario(withoutDv)) return null;

  const free = barcode.slice(19); // campo livre (25 dígitos)
  const field1 = barcode.slice(0, 4) + free.slice(0, 5);
  const field2 = free.slice(5, 15);
  const field3 = free.slice(15, 25);
  const f1 = field1 + mod10(field1);
  const f2 = field2 + mod10(field2);
  const f3 = field3 + mod10(field3);
  const digitableLine = `${f1.slice(0, 5)}.${f1.slice(5)} ${f2.slice(0, 5)}.${f2.slice(5)} ${f3.slice(0, 5)}.${f3.slice(5)} ${barcode[4]} ${barcode.slice(5, 19)}`;

  const cents = Number(barcode.slice(9, 19));
  return { kind: 'bancario', barcode, digitableLine, bankCode: barcode.slice(0, 3), amount: cents > 0 ? cents / 100 : null };
}

function parseArrecadacao(barcode: string): Boleto | null {
  const valueId = barcode[2];
  const dvOf = valueId === '6' || valueId === '7' ? mod10 : valueId === '8' || valueId === '9' ? mod11Arrecadacao : null;
  if (!dvOf) return null;

  const withoutDv = barcode.slice(0, 3) + barcode.slice(4);
  if (Number(barcode[3]) !== dvOf(withoutDv)) return null;

  const blocks = [0, 11, 22, 33].map((start) => {
    const block = barcode.slice(start, start + 11);
    return `${block}-${dvOf(block)}`;
  });
  // 6 e 8 = valor efetivo em reais; 7 e 9 = valor de referência (não é o
  // valor a pagar), então não é mostrado.
  const cents = Number(barcode.slice(4, 15));
  const amount = (valueId === '6' || valueId === '8') && cents > 0 ? cents / 100 : null;
  return { kind: 'arrecadacao', barcode, digitableLine: blocks.join(' '), amount };
}

/** `null` se não for um código de barras de boleto válido (44 dígitos, DVs
 * conferidos). */
export function parseBoletoBarcode(text: string): Boleto | null {
  if (!/^\d{44}$/.test(text)) return null;
  return text[0] === '8' ? parseArrecadacao(text) : parseBancario(text);
}

/** Só os dígitos da linha digitável — o que os apps de banco aceitam colar. */
export function digitsOnly(text: string): string {
  return text.replace(/\D/g, '');
}
