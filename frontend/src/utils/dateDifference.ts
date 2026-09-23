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

function toEpochDay(date: DateParts): number {
  return Math.round(Date.UTC(date.year, date.month - 1, date.day) / 86_400_000);
}

/** Diferença de calendário entre duas datas — total de dias corridos, mais
 * a repartição em anos/meses/dias (ex.: "2 anos, 3 meses e 10 dias"),
 * mesmo algoritmo usado pela calculadora de idade. `start` precisa ser
 * anterior ou igual a `end`. */
export function calendarDiff(start: DateParts, end: DateParts): DateDifference {
  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    const prevMonth = end.month === 1 ? 12 : end.month - 1;
    const prevYear = end.month === 1 ? end.year - 1 : end.year;
    days += daysInMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days, totalDays: toEpochDay(end) - toEpochDay(start) };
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
