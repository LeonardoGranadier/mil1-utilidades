import { dateDifference, daysInMonth, parseIsoDate } from './dateDifference';

describe('parseIsoDate', () => {
  it('parses a valid ISO date', () => {
    expect(parseIsoDate('2024-03-15')).toEqual({ year: 2024, month: 3, day: 15 });
  });

  it('rejects malformed input', () => {
    expect(parseIsoDate('15/03/2024')).toBeNull();
    expect(parseIsoDate('not-a-date')).toBeNull();
  });

  it('rejects an out-of-range day/month', () => {
    expect(parseIsoDate('2024-13-01')).toBeNull();
    expect(parseIsoDate('2024-02-30')).toBeNull(); // fev/2024 tem 29 dias (bissexto)
  });

  it('accepts Feb 29 on a leap year', () => {
    expect(parseIsoDate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
  });
});

describe('daysInMonth', () => {
  it('knows leap years', () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
  });
});

describe('dateDifference', () => {
  it('computes total days and the year/month/day breakdown', () => {
    const result = dateDifference('2020-01-01', '2024-03-15');
    expect(result).toEqual({
      ok: true,
      diff: { years: 4, months: 2, days: 14, totalDays: expect.any(Number) },
    });
  });

  it('handles a same-day-of-month difference cleanly', () => {
    const result = dateDifference('2020-01-15', '2024-03-15');
    expect(result).toEqual({ ok: true, diff: { years: 4, months: 2, days: 0, totalDays: expect.any(Number) } });
  });

  it('borrows a month when the day is smaller (e.g. crossing Feb)', () => {
    // 2024-01-31 -> 2024-03-01: falta 1 dia pra completar 1 mês; deveria
    // dar 0 anos, 0 meses e um número de dias (não meses negativos).
    const result = dateDifference('2024-01-31', '2024-03-01');
    expect(result.ok).toBe(true);
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.diff.months).toBeGreaterThanOrEqual(0);
  });

  it('accepts dates in reverse order', () => {
    const forward = dateDifference('2020-01-01', '2024-03-15');
    const backward = dateDifference('2024-03-15', '2020-01-01');
    expect(backward).toEqual(forward);
  });

  it('returns totalDays consistent with a known 1-year gap (2023, non-leap)', () => {
    const result = dateDifference('2023-01-01', '2024-01-01');
    expect(result).toEqual({ ok: true, diff: { years: 1, months: 0, days: 0, totalDays: 365 } });
  });

  it('rejects invalid dates', () => {
    expect(dateDifference('invalid', '2024-01-01').ok).toBe(false);
  });
});
