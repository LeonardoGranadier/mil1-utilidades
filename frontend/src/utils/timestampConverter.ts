import type { Language } from './i18n';

export type TimestampUnit = 'seconds' | 'milliseconds';

export type TimestampResult =
  | { ok: true; iso: string; local: string; likelyMilliseconds: boolean }
  | { ok: false; error: string };
export type UnixResult = { ok: true; seconds: number; milliseconds: number; read: string } | { ok: false; error: string };

// 10^11 segundos é o ano 5138: com "segundos" marcado, um número desse
// tamanho quase sempre é um timestamp em milissegundos (13 dígitos hoje).
const LIKELY_MILLISECONDS = 1e11;

const LOCAL_FORMAT: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
};

/** Converte um timestamp Unix (segundos ou milissegundos) para data legível. */
export function unixToDate(value: string, unit: TimestampUnit, language: Language = 'pt'): TimestampResult {
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return { ok: false, error: 'Digite um número inteiro (timestamp Unix).' };
  }

  const number = Number(trimmed);
  const millis = unit === 'seconds' ? number * 1000 : number;
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: 'Timestamp fora do intervalo representável.' };
  }

  return {
    ok: true,
    iso: date.toISOString(),
    local: date.toLocaleString(language === 'en' ? 'en-US' : 'pt-BR'),
    likelyMilliseconds: unit === 'seconds' && Math.abs(number) >= LIKELY_MILLISECONDS,
  };
}

const SLASH_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:?\d{2})?)?$/i;

/** Converte uma data em timestamp Unix. Aceita dd/mm/aaaa (com hora
 * opcional) e ISO 8601 (aaaa-mm-dd, com hora e fuso opcionais). Sem fuso,
 * vale o horário do aparelho. No site em inglês, a data com barras é lida
 * como mm/dd/aaaa.
 *
 * A leitura é explícita, sem `new Date(texto)`: o `Date` lia "01/02/2024"
 * no formato americano (2 de janeiro), recusava "13/02/2024" e tratava
 * "2024-01-01" como meia-noite UTC, mas "2024-01-01T00:00" como horário
 * local (ADR-089). `read` devolve a data lida, para conferência. */
export function dateToUnix(value: string, language: Language = 'pt'): UnixResult {
  const trimmed = value.trim();
  const slash = SLASH_DATE.exec(trimmed);
  const iso = slash ? null : ISO_DATE.exec(trimmed);
  if (!slash && !iso) {
    return { ok: false, error: 'Use dd/mm/aaaa (ex.: 01/02/2024 14:30) ou ISO (ex.: 2024-02-01T14:30:00Z).' };
  }

  const [day, month, year, hour, minute, second] = slash
    ? [slash[language === 'en' ? 2 : 1], slash[language === 'en' ? 1 : 2], slash[3], slash[4], slash[5], slash[6]].map((part) => Number(part ?? 0))
    : [iso![3], iso![2], iso![1], iso![4], iso![5], iso![6]].map((part) => Number(part ?? 0));
  const millisecond = iso?.[7] ? Number(iso[7].padEnd(3, '0')) : 0;
  const zone = iso?.[8];

  if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate() || hour > 23 || minute > 59 || second > 59) {
    return { ok: false, error: 'Data inválida.' };
  }

  let millis: number;
  if (zone) {
    const offsetMinutes =
      zone.toUpperCase() === 'Z' ? 0 : (zone[0] === '-' ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(-2)));
    millis = Date.UTC(year, month - 1, day, hour, minute, second, millisecond) - offsetMinutes * 60_000;
  } else {
    const local = new Date(year, month - 1, day, hour, minute, second, millisecond);
    // `setFullYear` evita que anos 0–99 virem 1900–1999.
    local.setFullYear(year);
    millis = local.getTime();
  }

  return {
    ok: true,
    seconds: Math.floor(millis / 1000),
    milliseconds: millis,
    read: new Date(millis).toLocaleString(language === 'en' ? 'en-US' : 'pt-BR', { ...LOCAL_FORMAT, ...(language === 'en' && { month: 'short' }) }),
  };
}
