/**
 * Validação de CPF/CNPJ pelo algoritmo oficial de dígitos verificadores
 * (módulo 11) — puramente local, sem nenhuma chamada de rede. Nenhum CPF
 * ou CNPJ real é enviado a lugar nenhum; a validação roda inteira no
 * navegador do usuário.
 */

export type DocumentKind = 'cpf' | 'cnpj';

export interface DocumentValidationResult {
  kind: DocumentKind | null;
  valid: boolean;
  formatted: string;
  digits: string;
}

function onlyDigits(input: string): string {
  return input.replace(/\D/g, '');
}

/** Sequências como "00000000000" ou "11111111111" passam no cálculo do
 * dígito verificador por coincidência matemática, mas nunca são CPFs/CNPJs
 * reais emitidos — rejeitadas explicitamente, como todo validador faz. */
function isAllSameDigit(digits: string): boolean {
  return digits.split('').every((d) => d === digits[0]);
}

function checkDigit(digits: string, weights: number[]): number {
  const sum = weights.reduce((total, weight, index) => total + Number(digits[index]) * weight, 0);
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

export function validateCpf(rawDigits: string): boolean {
  const digits = onlyDigits(rawDigits);
  if (digits.length !== 11 || isAllSameDigit(digits)) return false;

  const firstCheck = checkDigit(digits, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  if (firstCheck !== Number(digits[9])) return false;

  const secondCheck = checkDigit(digits, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return secondCheck === Number(digits[10]);
}

export function validateCnpj(rawDigits: string): boolean {
  const digits = onlyDigits(rawDigits);
  if (digits.length !== 14 || isAllSameDigit(digits)) return false;

  const firstCheck = checkDigit(digits, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  if (firstCheck !== Number(digits[12])) return false;

  const secondCheck = checkDigit(digits, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return secondCheck === Number(digits[13]);
}

export function formatCpf(digits: string): string {
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function formatCnpj(digits: string): string {
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

/** Gera um CPF **fictício**, mas com dígito verificador matematicamente
 * válido (mesmo algoritmo de `validateCpf`) — para o Gerador de Pessoas
 * (dados de teste). Os 9 primeiros dígitos são aleatórios; nunca checado
 * contra uma lista real, então um CPF gerado pode coincidir com um de
 * verdade só por acaso estatístico (chance desprezível, ~1 em 10⁹) —
 * mesmo risco que qualquer gerador desse tipo já aceita.
 */
export function generateFakeCpf(): string {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  const firstCheck = checkDigit(base, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const withFirst = base + firstCheck;
  const secondCheck = checkDigit(withFirst, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return withFirst + secondCheck;
}

/** Detecta CPF (11 dígitos) vs CNPJ (14 dígitos) pelo tamanho, único jeito
 * confiável sem contexto adicional (mesma convenção que sites como o da
 * Receita Federal usam). Qualquer outro tamanho não é nenhum dos dois. */
export function validateCpfOrCnpj(input: string): DocumentValidationResult {
  const digits = onlyDigits(input);

  if (digits.length === 11) {
    return { kind: 'cpf', valid: validateCpf(digits), formatted: formatCpf(digits), digits };
  }
  if (digits.length === 14) {
    return { kind: 'cnpj', valid: validateCnpj(digits), formatted: formatCnpj(digits), digits };
  }
  return { kind: null, valid: false, formatted: digits, digits };
}
