import { addMonths, calendarDiff, parseIsoDate, toEpochDay, type DateDifference } from './dateDifference';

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

  if (toEpochDay(birth) > toEpochDay(asOf)) {
    return { ok: false, reason: 'future-birth', error: 'A data de nascimento não pode ser no futuro.' };
  }

  const age = calendarDiff(birth, asOf);

  // Próximo aniversário (hoje conta: 0 dias): mesma regra da idade
  // (`addMonths`), então quem nasceu em 29 de fevereiro faz aniversário em
  // 1º de março nos anos não bissextos, o mesmo dia em que a idade muda.
  // Antes, o aniversário era em 28/02 e a idade só mudava em 01/03, e no
  // próprio dia aparecia "faltam 365 dias" (ADR-088).
  const asOfDay = toEpochDay(asOf);
  let nextBirthday = addMonths(birth, age.years * 12);
  if (toEpochDay(nextBirthday) < asOfDay) nextBirthday = addMonths(birth, (age.years + 1) * 12);
  const daysUntilNextBirthday = toEpochDay(nextBirthday) - asOfDay;

  return { ok: true, result: { age, daysUntilNextBirthday } };
}

function isoDateToParts(date: Date) {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}
