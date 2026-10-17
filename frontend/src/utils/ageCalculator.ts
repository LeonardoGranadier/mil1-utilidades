import { calendarDiff, daysInMonth, parseIsoDate, type DateDifference } from './dateDifference';

export interface AgeResult {
  age: DateDifference;
  daysUntilNextBirthday: number;
}

// `reason` estável para o formulário escolher a mensagem no idioma da tela
// (ADR-074); `error` continua em PT para quem já usa o texto direto.
export type AgeCalcErrorReason = 'invalid-birth' | 'invalid-as-of' | 'future-birth';

export type AgeCalcResult = { ok: true; result: AgeResult } | { ok: false; reason: AgeCalcErrorReason; error: string };

/** Idade a partir da data de nascimento, calculada em relação a `asOfIso`
 * (padrão: hoje) — reaproveita o mesmo algoritmo de diferença de
 * calendário da ferramenta "Diferença entre datas". */
export function calculateAge(birthDateIso: string, asOfIso?: string): AgeCalcResult {
  const birth = parseIsoDate(birthDateIso);
  if (!birth) return { ok: false, reason: 'invalid-birth', error: 'Data de nascimento inválida.' };

  const asOf = asOfIso ? parseIsoDate(asOfIso) : isoDateToParts(new Date());
  if (!asOf) return { ok: false, reason: 'invalid-as-of', error: 'Data de referência inválida.' };

  if (Date.UTC(birth.year, birth.month - 1, birth.day) > Date.UTC(asOf.year, asOf.month - 1, asOf.day)) {
    return { ok: false, reason: 'future-birth', error: 'A data de nascimento não pode ser no futuro.' };
  }

  const age = calendarDiff(birth, asOf);

  // Próximo aniversário: mesmo dia/mês, no ano corrente (ou no próximo, se
  // já tiver passado esse ano) — usa o dia 28 quando o nascimento foi em 29
  // de fevereiro e o ano do próximo aniversário não é bissexto.
  let nextBirthdayYear = asOf.year;
  const birthdayThisYearDay = Math.min(birth.day, daysInMonth(asOf.year, birth.month));
  const birthdayPassedOrToday =
    Date.UTC(asOf.year, birth.month - 1, birthdayThisYearDay) <= Date.UTC(asOf.year, asOf.month - 1, asOf.day);
  if (birthdayPassedOrToday) nextBirthdayYear += 1;

  const nextBirthdayDay = Math.min(birth.day, daysInMonth(nextBirthdayYear, birth.month));
  const daysUntilNextBirthday = Math.round(
    (Date.UTC(nextBirthdayYear, birth.month - 1, nextBirthdayDay) - Date.UTC(asOf.year, asOf.month - 1, asOf.day)) / 86_400_000,
  );

  return { ok: true, result: { age, daysUntilNextBirthday } };
}

function isoDateToParts(date: Date) {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}
