import { calculateAge } from './ageCalculator';

describe('calculateAge', () => {
  it('computes exact age on the birthday itself', () => {
    const result = calculateAge('1990-06-15', '2024-06-15');
    expect(result).toEqual({
      ok: true,
      result: { age: { years: 34, months: 0, days: 0, totalDays: expect.any(Number) }, daysUntilNextBirthday: 365 },
    });
  });

  it('computes age and days-to-birthday the day before the birthday', () => {
    const result = calculateAge('1990-06-15', '2024-06-14');
    expect(result).toEqual({
      ok: true,
      result: { age: { years: 33, months: 11, days: 30, totalDays: expect.any(Number) }, daysUntilNextBirthday: 1 },
    });
  });

  it('handles a Feb 29 birthday in a non-leap reference year', () => {
    const result = calculateAge('2000-02-29', '2023-03-01');
    expect(result.ok).toBe(true);
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.result.daysUntilNextBirthday).toBe(365);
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
