import { calculateAge } from './ageCalculator';

describe('calculateAge', () => {
  // ADR-088: no próprio dia o formulário dizia "faltam 365 dias".
  it('computes exact age on the birthday itself, with 0 days to the birthday', () => {
    const result = calculateAge('1990-06-15', '2024-06-15');
    expect(result).toEqual({
      ok: true,
      result: { age: { years: 34, months: 0, days: 0, totalDays: expect.any(Number) }, daysUntilNextBirthday: 0 },
    });
  });

  it('counts to next year the day after the birthday', () => {
    const result = calculateAge('1990-06-15', '2024-06-16');
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.result.daysUntilNextBirthday).toBe(364);
  });

  it('never gives negative days (born on the 31st, checked on Mar 1)', () => {
    const result = calculateAge('2000-01-31', '2021-03-01');
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.result.age).toEqual({ years: 21, months: 1, days: 0, totalDays: expect.any(Number) });
  });

  it('computes age and days-to-birthday the day before the birthday', () => {
    const result = calculateAge('1990-06-15', '2024-06-14');
    expect(result).toEqual({
      ok: true,
      result: { age: { years: 33, months: 11, days: 30, totalDays: expect.any(Number) }, daysUntilNextBirthday: 1 },
    });
  });

  // ADR-088: Feb 29 completa ano em 1º de março nos anos não bissextos
  // (Código Civil, art. 132, § 3º) — idade e próximo aniversário na mesma
  // regra. Antes, em 28/02 a idade dizia "11 meses e 30 dias" e o
  // aniversário "faltam 365 dias".
  it.each([
    ['2023-02-28', { years: 22, months: 11, days: 30 }, 1],
    ['2023-03-01', { years: 23, months: 0, days: 0 }, 0],
    ['2023-03-02', { years: 23, months: 0, days: 1 }, 364],
    ['2024-02-28', { years: 23, months: 11, days: 30 }, 1],
    ['2024-02-29', { years: 24, months: 0, days: 0 }, 0],
  ])('Feb 29 birthday as of %s', (asOf, age, daysUntil) => {
    const result = calculateAge('2000-02-29', asOf);
    expect(result).toEqual({ ok: true, result: { age: { ...age, totalDays: expect.any(Number) }, daysUntilNextBirthday: daysUntil } });
  });

  it('rejects a birth date in the future', () => {
    expect(calculateAge('2999-01-01', '2024-01-01').ok).toBe(false);
  });

  it('rejects invalid dates', () => {
    expect(calculateAge('not-a-date', '2024-01-01').ok).toBe(false);
  });

  it('defaults the reference date to today when omitted', () => {
    const result = calculateAge('1990-01-01');
    expect(result.ok).toBe(true);
  });
});
