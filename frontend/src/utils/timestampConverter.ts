export type TimestampUnit = 'seconds' | 'milliseconds';

export type TimestampResult = { ok: true; iso: string; local: string } | { ok: false; error: string };
export type UnixResult = { ok: true; seconds: number; milliseconds: number } | { ok: false; error: string };

/** Converte um timestamp Unix (segundos ou milissegundos) para data legível. */
export function unixToDate(value: string, unit: TimestampUnit): TimestampResult {
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return { ok: false, error: 'Digite um número inteiro (timestamp Unix).' };
  }

  const millis = unit === 'seconds' ? Number(trimmed) * 1000 : Number(trimmed);
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: 'Timestamp fora do intervalo representável.' };
  }

  return { ok: true, iso: date.toISOString(), local: date.toLocaleString('pt-BR') };
}

/** Converte uma data (qualquer formato que `Date` reconheça, ex.: valor de
 * `<input type="datetime-local">` ou uma string ISO) para timestamp Unix. */
export function dateToUnix(value: string): UnixResult {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: 'Data inválida.' };
  }

  return { ok: true, seconds: Math.floor(date.getTime() / 1000), milliseconds: date.getTime() };
}
