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

  // ADR-088: o algoritmo antigo pegava emprestado o mês anterior uma vez só
  // e devolvia dias negativos ("1 mês e -2 dias"). Regra do Código Civil
  // (art. 132, § 3º): sem o dia correspondente, o mês vence no dia seguinte.
  it.each([
    ['2021-01-31', '2021-03-01', { years: 0, months: 1, days: 0, totalDays: 29 }],
    ['2021-01-31', '2021-02-28', { years: 0, months: 0, days: 28, totalDays: 28 }],
    ['2024-01-31', '2024-03-01', { years: 0, months: 1, days: 0, totalDays: 30 }],
    ['2021-01-30', '2021-03-01', { years: 0, months: 1, days: 0, totalDays: 30 }],
    ['2021-01-31', '2021-03-02', { years: 0, months: 1, days: 1, totalDays: 30 }],
    ['2021-03-31', '2021-05-01', { years: 0, months: 1, days: 0, totalDays: 31 }],
    ['2021-01-31', '2021-03-31', { years: 0, months: 2, days: 0, totalDays: 59 }],
    ['2020-02-29', '2021-02-28', { years: 0, months: 11, days: 30, totalDays: 365 }],
    ['2020-02-29', '2021-03-01', { years: 1, months: 0, days: 0, totalDays: 366 }],
    ['2020-02-29', '2024-02-29', { years: 4, months: 0, days: 0, totalDays: 1461 }],
  ])('%s -> %s never gives negative days', (start, end, expected) => {
    expect(dateDifference(start, end)).toEqual({ ok: true, diff: expected });
  });

  it('never gives a negative part for any pair of days across two years', () => {
    const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
    const base = Date.UTC(2023, 0, 1);
    const bad: string[] = [];
    // Todo dia de 2023–2024 contra os 100 dias seguintes: cobre toda virada
    // de mês (31 → mês de 30, fevereiro comum e bissexto).
    for (let i = 0; i < 730; i++) {
      for (let j = i; j < i + 100; j++) {
        const result = dateDifference(toIso(base + i * 86_400_000), toIso(base + j * 86_400_000));
        const { days, months } = (result as Extract<typeof result, { ok: true }>).diff;
        // Um expect por par deixava o teste lento (passava de 5 s).
        if (days < 0 || days > 30 || months < 0 || months > 11) bad.push(`${toIso(base + i * 86_400_000)} -> ${toIso(base + j * 86_400_000)}: ${months}m ${days}d`);
      }
    }
    expect(bad).toEqual([]);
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
