import { axisTicks, parseRateHistory, periodStart, summarize, tableRows } from './rateHistory';

it('goes back a period, landing on a day that exists', () => {
  expect(periodStart('1m', new Date(2027, 2, 31))).toBe('2027-02-28');
  expect(periodStart('1y', new Date(2026, 11, 26))).toBe('2025-12-26');
  expect(periodStart('6m', new Date(2027, 0, 15))).toBe('2026-07-15');
});

it('reads and sorts the rates, and refuses other formats', () => {
  const points = parseRateHistory({ rates: { '2026-01-05': { BRL: 6 }, '2026-01-02': { BRL: 5 }, '2026-01-06': {} } });
  expect(points).toEqual([{ date: '2026-01-02', value: 5 }, { date: '2026-01-05', value: 6 }]);
  expect(summarize(points)).toMatchObject({ lowest: points[0], highest: points[1] });
  expect(summarize(points).change).toBeCloseTo(20);
  for (const wrong of [null, {}, { rates: {} }, { message: 'not found' }]) expect(() => parseRateHistory(wrong)).toThrow();
});

it('picks round axis values that cover the data', () => {
  expect(axisTicks(5.12, 5.68)).toEqual([5, 5.2, 5.4, 5.6, 5.8]);
  expect(axisTicks(3.05, 6.2)).toEqual([3, 4, 5, 6, 7]);
  for (const [min, max] of [[0.0312, 0.0389], [5, 5], [1, 1.0001]]) {
    const ticks = axisTicks(min, max);
    expect(ticks[0]).toBeLessThanOrEqual(min);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
    expect(ticks.length).toBeGreaterThan(1);
  }
});

it('summarizes the table by month, or by year when long', () => {
  const series = (months: number) =>
    Array.from({ length: months * 2 }, (_, index) => ({
      date: new Date(Date.UTC(2020, Math.floor(index / 2), index % 2 ? 20 : 5)).toISOString().slice(0, 10),
      value: index,
    }));
  expect(tableRows(series(12)).map(({ value }) => value).slice(0, 2)).toEqual([1, 3]);
  expect(tableRows(series(36))).toHaveLength(3);
  expect(tableRows(series(1))).toHaveLength(2);
});
