import { validateCnpj, validateCpf } from './cpfCnpj';
import { parseNumberInput } from './normalizeNumberInput';

export const PIX_KEY_TYPES = ['cpf', 'cnpj', 'phone', 'email', 'random'] as const;
export type PixKeyType = (typeof PIX_KEY_TYPES)[number];

export interface PixInput {
  keyType: PixKeyType;
  key: string;
  name: string;
  city: string;
  /** Vazio = quem paga digita o valor. */
  amount: string;
  description: string;
}

export type PixError = 'key' | 'name' | 'city' | 'amount' | 'description';
export type PixResult = { ok: true; payload: string } | { ok: false; error: PixError };

// Limites do padrão EMV usado pelo Pix (Manual de Padrões para Iniciação do
// Pix, Banco Central): nome 25, cidade 15, e 99 para cada campo — inclusive
// o 26, que guarda a chave e a descrição juntas.
const NAME_MAX = 25;
const CITY_MAX = 15;
const FIELD_MAX = 99;
const EMAIL_KEY_MAX = 77;

/** Campo EMV: id de 2 dígitos + tamanho com 2 dígitos + valor. */
function field(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), exigido no campo 63. */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Só ASCII visível: o tamanho do campo é contado em caracteres, e apps de
 * banco recusam ou leem errado o código com acento. */
function toAscii(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Devolve a chave no formato em que o Pix a registra, ou `null` se inválida.
 * O tipo vem escolhido pela pessoa porque CPF e celular têm 11 dígitos. */
export function normalizePixKey(type: PixKeyType, raw: string): string | null {
  const key = raw.trim();
  const digits = key.replace(/\D/g, '');
  switch (type) {
    case 'cpf':
      return /^[\d.\-\s]+$/.test(key) && validateCpf(digits) ? digits : null;
    case 'cnpj':
      return /^[\d.\-/\s]+$/.test(key) && validateCnpj(digits) ? digits : null;
    case 'phone': {
      if (!/^[+\d()\-.\s]+$/.test(key)) return null;
      const national = digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits;
      return /^[1-9][1-9]9\d{8}$/.test(national) ? `+55${national}` : null;
    }
    case 'email': {
      const email = key.toLowerCase();
      return email.length <= EMAIL_KEY_MAX && /^[a-z0-9.!#$&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email) ? email : null;
    }
    case 'random': {
      const uuid = key.toLowerCase();
      return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(uuid) ? uuid : null;
    }
  }
}

/** Monta o Pix copia e cola estático. Não consulta banco nenhum: não há como
 * saber daqui se a chave existe nem de quem ela é. */
export function buildPixPayload(input: PixInput): PixResult {
  const key = normalizePixKey(input.keyType, input.key);
  if (!key) return { ok: false, error: 'key' };

  const name = toAscii(input.name).slice(0, NAME_MAX).trim();
  if (!name) return { ok: false, error: 'name' };
  const city = toAscii(input.city).slice(0, CITY_MAX).trim();
  if (!city) return { ok: false, error: 'city' };

  let amountField = '';
  if (input.amount.trim() !== '') {
    const amount = parseNumberInput(input.amount);
    const text = amount.toFixed(2);
    // Mais de 2 casas é recusado em vez de arredondado: é valor de cobrança.
    if (!(amount >= 0.01) || text.length > 13 || Number(text) !== amount) return { ok: false, error: 'amount' };
    amountField = field('54', text);
  }

  const description = toAscii(input.description);
  const account = field('00', 'br.gov.bcb.pix') + field('01', key) + (description ? field('02', description) : '');
  if (account.length > FIELD_MAX) return { ok: false, error: 'description' };

  const body =
    field('00', '01') +
    field('26', account) +
    field('52', '0000') +
    field('53', '986') +
    amountField +
    field('58', 'BR') +
    field('59', name) +
    field('60', city) +
    field('62', field('05', '***')) +
    '6304';
  return { ok: true, payload: body + crc16(body) };
}
