import { parseIsoDate } from './dateDifference';

export type BusinessDaysResult = { ok: true; businessDays: number; weekendDays: number } | { ok: false; error: string };

/** Conta dias úteis (segunda a sexta) entre duas datas, **inclusive** as
 * duas pontas — não considera feriados (só fins de semana; ver ADR). */
export function countBusinessDays(startIso: string, endIso: string): BusinessDaysResult {
  const startParsed = parseIsoDate(startIso);
  const endParsed = parseIsoDate(endIso);
  if (!startParsed || !endParsed) {
    return { ok: false, error: 'Datas inválidas.' };
  }

  let startMs = Date.UTC(startParsed.year, startParsed.month - 1, startParsed.day);
  let endMs = Date.UTC(endParsed.year, endParsed.month - 1, endParsed.day);
  if (startMs > endMs) [startMs, endMs] = [endMs, startMs];

  let businessDays = 0;
  let weekendDays = 0;
  for (let day = startMs; day <= endMs; day += 86_400_000) {
    const weekday = new Date(day).getUTCDay(); // 0 = domingo, 6 = sábado
    if (weekday === 0 || weekday === 6) weekendDays++;
    else businessDays++;
  }

  return { ok: true, businessDays, weekendDays };
}
