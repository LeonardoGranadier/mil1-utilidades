export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
}

export interface DateDifference {
  totalDays: number;
  years: number;
  months: number;
  days: number;
}

export type DateDiffResult = { ok: true; diff: DateDifference } | { ok: false; error: string };

/** Parseia "YYYY-MM-DD" (formato de `<input type="date">`) sem passar por
 * `Date`/fuso horário — evita o clássico bug de "um dia a menos/a mais"
 * de interpretar a data como meia-noite UTC e exibir no fuso local. */
export function parseIsoDate(input: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) return null;

  const [, yearStr, monthStr, dayStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  return { year, month, day };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toEpochDay(date: DateParts): number {
  return Math.round(Date.UTC(date.year, date.month - 1, date.day) / 86_400_000);
}

/** Soma `months` meses a uma data. Quando o mês de destino não tem esse dia
 * (31 de janeiro + 1 mês, 29 de fevereiro + 1 ano), vale o dia seguinte,
 * 1º do mês seguinte, como no Código Civil (art. 132, § 3º: o prazo vence
 * "no imediato, se faltar exata correspondência"). ADR-088. */
export function addMonths(date: DateParts, months: number): DateParts {
  const monthIndex = date.year * 12 + (date.month - 1) + months;
  const year = Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1;
  if (date.day <= daysInMonth(year, month)) return { year, month, day: date.day };
  return month === 12 ? { year: year + 1, month: 1, day: 1 } : { year, month: month + 1, day: 1 };
}

/** Diferença de calendário entre duas datas — total de dias corridos, mais
 * a repartição em anos/meses/dias (ex.: "2 anos, 3 meses e 10 dias"),
 * mesmo algoritmo usado pela calculadora de idade. `start` precisa ser
 * anterior ou igual a `end`.
 *
 * Conta quantos meses inteiros cabem (`addMonths`, com a regra do dia
 * seguinte) e o resto em dias. O algoritmo anterior pegava emprestado o
 * mês anterior uma vez só e dava dias negativos: 31/01 → 01/03 saía
 * "1 mês e -2 dias" (ADR-088). */
export function calendarDiff(start: DateParts, end: DateParts): DateDifference {
  let months = (end.year - start.year) * 12 + (end.month - start.month);
  while (months > 0 && toEpochDay(addMonths(start, months)) > toEpochDay(end)) months -= 1;
  const days = toEpochDay(end) - toEpochDay(addMonths(start, months));
  return { years: Math.floor(months / 12), months: months % 12, days, totalDays: toEpochDay(end) - toEpochDay(start) };
}

/** Diferença entre duas datas em "YYYY-MM-DD" — aceita as duas em qualquer
 * ordem (inverte sozinho se `end` vier antes de `start`). */
export function dateDifference(startIso: string, endIso: string): DateDiffResult {
  const startParsed = parseIsoDate(startIso);
  const endParsed = parseIsoDate(endIso);
  if (!startParsed || !endParsed) {
    return { ok: false, error: 'Datas inválidas.' };
  }

  const [start, end] = toEpochDay(startParsed) <= toEpochDay(endParsed) ? [startParsed, endParsed] : [endParsed, startParsed];
  return { ok: true, diff: calendarDiff(start, end) };
}
