import { correctAmount, parseIndexSeries } from './inflation';

const series = parseIndexSeries([
  { data: '01/01/2026', valor: '1.00' },
  { data: '01/02/2026', valor: '-0.50' },
  { data: '01/03/2026', valor: '2.00' },
]);

describe('inflation', () => {
  it('compounds from the start month through the last one, both included', () => {
    const result = correctAmount(1000, '2026-02', series);
    expect(result?.corrected).toBeCloseTo(1000 * 0.995 * 1.02, 6);
    expect(result?.accumulated).toBeCloseTo(1.49, 6);
    expect(result?.lastMonth).toBe('2026-03');
  });

  it('returns null when the start month has no index yet', () => {
    expect(correctAmount(1000, '2026-04', series)).toBeNull();
  });

  // IPCA de 2015 (Banco Central, série 433): o acumulado oficial é 10,67%.
  it('matches the official IPCA for 2015', () => {
    const rates = ['1.24', '1.22', '1.32', '0.71', '0.74', '0.79', '0.62', '0.22', '0.54', '0.82', '1.01', '0.96'];
    const year = parseIndexSeries(rates.map((valor, i) => ({ data: `01/${String(i + 1).padStart(2, '0')}/2015`, valor })));
    expect(correctAmount(100, '2015-01', year)?.accumulated.toFixed(2)).toBe('10.67');
    expect(correctAmount(100, '2015-01', year)?.last12Months.toFixed(2)).toBe('10.67');
  });

  it('rejects an unexpected response instead of computing garbage', () => {
    expect(() => parseIndexSeries({ error: 'x' })).toThrow();
    expect(() => parseIndexSeries([])).toThrow();
    expect(() => parseIndexSeries([{ data: '01/01/2026', valor: '' }])).toThrow();
  });
});
