import { parseEarthquakes, translatePlace } from './earthquakes';

const feature = (id: string, over: object = {}, geometry: object | null = { coordinates: [119.8, 1.2, 10] }) => ({
  id,
  properties: { mag: 5.5, place: 'x', time: 1000, url: 'https://earthquake.usgs.gov/a', type: 'earthquake', ...over },
  geometry,
});

describe('parseEarthquakes', () => {
  it('sorts by most recent and leaves out explosions and incomplete events', () => {
    const result = parseEarthquakes({
      features: [
        feature('old'),
        feature('new', { time: 2000 }),
        feature('blast', { type: 'explosion' }),
        feature('nomag', { mag: null }),
        feature('nowhere', {}, null),
      ],
    });
    expect(result.map(({ id }) => id)).toEqual(['new', 'old']);
    expect(result[0]).toMatchObject({ latitude: 1.2, longitude: 119.8, depth: 10 });
  });

  it('never links outside USGS', () => {
    expect(parseEarthquakes({ features: [feature('a', { url: 'javascript:alert(1)' })] })[0].url).toBe(
      'https://earthquake.usgs.gov/',
    );
  });

  it('rejects an unknown format', () => {
    expect(() => parseEarthquakes({})).toThrow();
    expect(() => parseEarthquakes(null)).toThrow();
  });
});

describe('translatePlace', () => {
  it.each([
    ['199 km N of Palu, Indonesia', '199 km a N de Palu, Indonésia'],
    ['23 km SW of Kushima, Japan', '23 km a SO de Kushima, Japão'],
    ['88 km SSW of Alberto Oviedo Mota, B.C., MX', '88 km a SSO de Alberto Oviedo Mota, B.C., MX'],
    ['Mid-Indian Ridge', 'Mid-Indian Ridge'],
    ['', ''],
  ])('%s', (place, expected) => expect(translatePlace(place)).toBe(expected));
});
