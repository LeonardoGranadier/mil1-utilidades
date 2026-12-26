import { focusUrl, parseFocus, parseLatest, seriesUrl } from './rates';

describe('rates', () => {
  it('asks for the Selic only up to today, since the series has future dates', () => {
    const url = seriesUrl('selic', new Date(2027, 0, 3));
    expect(url).toContain('sgs.432/dados?');
    expect(url).toContain('dataInicial=24/12/2026&dataFinal=03/01/2027');
    expect(seriesUrl('dollar', new Date())).toContain('sgs.1/dados/ultimos/1?');
  });

  it('reads the latest row, and refuses anything else', () => {
    expect(parseLatest([{ data: '23/12/2026', valor: '1' }, { data: '24/12/2026', valor: '5.6779' }])).toEqual({ date: '2026-12-24', value: 5.6779 });
    for (const wrong of [[], null, { erro: 'x' }, [{ data: '24/12/2026', valor: '' }], [{ data: '2026-12-24', valor: '1' }]]) {
      expect(() => parseLatest(wrong)).toThrow();
    }
  });

  it('keeps the newest Focus survey of each indicator, for this year and the next', () => {
    const row = (Indicador: string, Data: string, DataReferencia: string, Mediana: number) => ({ Indicador, Data, DataReferencia, Mediana });
    const value = [
      row('IPCA', '2026-12-18', '2027', 5.37),
      row('IPCA', '2026-12-18', '2026', 5.2),
      row('IPCA', '2026-12-17', '2026', 9),
      row('Selic', '2026-12-18', '2027', 12.75),
      row('Selic', '2026-12-18', '2028', 11),
    ];
    expect(parseFocus({ value }, 2026).map(({ indicator, year, value: median }) => [indicator, year, median])).toEqual([
      ['Selic', 2027, 12.75],
      ['IPCA', 2026, 5.2],
      ['IPCA', 2027, 5.37],
    ]);
    expect(() => parseFocus({ message: 'x' }, 2026)).toThrow();
    expect(focusUrl()).not.toContain(' ');
  });
});
