import { parseIndicators, parseOutline } from './cityProfile';

const row = (id: number, res: Record<string, string | null>) => ({ id, res: [{ localidade: '1', res }] });

describe('parseIndicators', () => {
  it('takes the latest year that has a value', () => {
    const { figures, demonym } = parseIndicators([
      row(47001, { '2023': '29850.96', '2021': '1', '2024': null }),
      row(30279, { '2025': '-' }),
      row(60030, { '2010': '5', '2022': '...' }),
      row(60409, { '2017': 'curitibano' }),
    ]);
    expect(figures).toEqual({ gdpPerCapita: { year: '2023', value: 29850.96 }, sewage: { year: '2010', value: 5 } });
    expect(demonym).toBe('curitibano');
  });

  it('accepts a city with nothing published, but not an error page', () => {
    expect(parseIndicators([])).toEqual({ figures: {}, demonym: '' });
    expect(() => parseIndicators({ message: 'x' })).toThrow();
  });
});

describe('parseOutline', () => {
  const square = [[0, 0], [2, 0], [2, 1], [0, 1], [0, 0]];

  it('fits the outline in the frame, north up, with several parts', () => {
    const one = parseOutline({ features: [{ geometry: { type: 'Polygon', coordinates: [square] } }] });
    expect(one.path).toMatch(/^M0\.0 50\.0L100\.0 50\.0L100\.0 0\.0/);
    const two = parseOutline({ features: [{ geometry: { type: 'MultiPolygon', coordinates: [[square], [square]] } }] });
    expect(two.path.match(/M/g)).toHaveLength(2);
  });

  it('rejects an answer without outline', () => {
    expect(() => parseOutline({ features: [] })).toThrow();
    expect(() => parseOutline(null)).toThrow();
  });
});
