import { distanceBetween, parseNearby } from './nearby';

const HERE = { latitude: -23.55, longitude: -46.63 };
const page = (pageid: number, lat: number, extra: object = {}) => ({ pageid, title: `L${pageid}`, coordinates: [{ lat, lon: -46.63 }], ...extra });

describe('distanceBetween', () => {
  it('measures São Paulo to Rio as about 360 km', () => {
    expect(distanceBetween({ latitude: -23.55, longitude: -46.63 }, { latitude: -22.91, longitude: -43.17 }) / 1000).toBeCloseTo(361, -1);
    expect(distanceBetween(HERE, HERE)).toBe(0);
  });
});

describe('parseNearby', () => {
  it('sorts by distance and skips pages without a position', () => {
    const result = parseNearby(
      { query: { pages: [page(1, -23.6), page(2, -23.551), { pageid: 3, title: 'Sem lugar' }] } },
      'pt',
      HERE,
    );
    expect(result.map(({ id }) => id)).toEqual([2, 1]);
    expect(result[0]).toMatchObject({ url: 'https://pt.wikipedia.org/?curid=2', description: '', thumbnail: null });
  });

  it('only accepts pictures from Wikimedia', () => {
    const picture = (source: string) =>
      parseNearby({ query: { pages: [page(1, -23.6, { thumbnail: { source } })] } }, 'pt', HERE)[0].thumbnail;
    expect(picture('https://upload.wikimedia.org/a.jpg')).toBe('https://upload.wikimedia.org/a.jpg');
    expect(picture('https://upload.wikimedia.org.evil.com/a.jpg')).toBeNull();
  });

  it('reads "nothing nearby" as an empty list, but not an error', () => {
    expect(parseNearby({ batchcomplete: true }, 'pt', HERE)).toEqual([]);
    expect(() => parseNearby({ error: { code: 'x' } }, 'pt', HERE)).toThrow();
    expect(() => parseNearby(null, 'pt', HERE)).toThrow();
  });
});
