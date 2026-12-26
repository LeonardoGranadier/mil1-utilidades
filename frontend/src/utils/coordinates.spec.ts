import { formatDdm, formatDms, fromUtm, parseCoordinates, toUtm } from './coordinates';

describe('parseCoordinates', () => {
  it.each([
    '-25.4284, -49.2733',
    '-25.4284 -49.2733',
    '-25,4284; -49,2733',
    '-25,4284, -49,2733',
    '−25.4284,−49.2733',
    '25.4284S 49.2733W',
    '25,4284° S, 49,2733° O',
    'W 49.2733 S 25.4284',
    `25°25'42.24"S 49°16'23.88"W`,
    '25° 25′ 42,24″ S, 49° 16′ 23,88″ O',
    '-25 25.704 -49 16.398',
  ])('reads %s', (text) => {
    const point = parseCoordinates(text)!;
    expect(point.latitude).toBeCloseTo(-25.4284, 6);
    expect(point.longitude).toBeCloseTo(-49.2733, 6);
  });

  it('keeps the sign below one degree', () => {
    expect(parseCoordinates(`-0°30' -51°3'`)).toEqual({ latitude: -0.5, longitude: -51.05 });
  });

  it.each([
    '', '-25.4', '91, 0', '0, 181', '10 60 0 20 0 0', '-25S 49W', '25N 49S', '25S', 'abc', '1 2 3', '10.5 30 20 10', '25°25\'S 49-16\'W', '10, 20 <b>',
  ])('refuses "%s"', (text) => expect(parseCoordinates(text)).toBeNull());
});

describe('degree formats', () => {
  it('writes minutes and seconds', () => {
    const point = { latitude: -25.4284, longitude: -49.2733 };
    expect(formatDms(point)).toBe(`25°25'42.2"S 49°16'23.9"W`);
    expect(formatDdm(point)).toBe(`25°25.704'S 49°16.398'W`);
  });

  it('carries the rounding instead of showing 60', () => {
    const point = { latitude: 9.9999999, longitude: 0 };
    expect(formatDms(point)).toBe(`10°00'00.0"N 0°00'00.0"E`);
    expect(formatDdm(point)).toBe(`10°00.000'N 0°00.000'E`);
  });
});

describe('UTM', () => {
  // Valores do PROJ (EPSG:326xx e 327xx).
  it.each([
    [-25.4284, -49.2733, 22, 'J', 673648.491, 7186491.014],
    [-23.5505, -46.6333, 23, 'K', 333287.915, 7394588.319],
    [-3.8447, -32.4119, 25, 'M', 565295.655, 9575016.262],
    [2.8235, -60.6758, 20, 'N', 758384.404, 312342.381],
    [-33.6917, -53.4567, 22, 'H', 272285.713, 6269317.747],
    [48.8583, 2.2945, 31, 'U', 448251.898, 5411943.794],
    [60.39, 5.32, 32, 'V', 297230.220, 6700510.175],
    [78.22, 15.65, 33, 'X', 514813.527, 8683004.153],
    [-41.2865, 174.7762, 60, 'G', 313781.070, 5427052.795],
  ] as const)('matches PROJ at %d, %d', (latitude, longitude, zone, band, easting, northing) => {
    const utm = toUtm({ latitude, longitude })!;
    expect([utm.zone, utm.band]).toEqual([zone, band]);
    expect(utm.easting).toBeCloseTo(easting, 2);
    expect(utm.northing).toBeCloseTo(northing, 2);
    const back = fromUtm(utm)!;
    expect(back.latitude).toBeCloseTo(latitude, 7);
    expect(back.longitude).toBeCloseTo(longitude, 7);
  });

  it('does not exist near the poles, and refuses impossible numbers', () => {
    expect(toUtm({ latitude: 85, longitude: 0 })).toBeNull();
    expect(toUtm({ latitude: -81, longitude: 0 })).toBeNull();
    const point = { zone: 22, north: false, easting: 673_000, northing: 7_185_000 };
    expect(fromUtm(point)).not.toBeNull();
    for (const wrong of [{ zone: 61 }, { zone: 1.5 }, { zone: NaN }, { easting: 5 }, { easting: NaN }, { northing: 1e8 }, { northing: 0 }]) {
      expect(fromUtm({ ...point, ...wrong })).toBeNull();
    }
  });
});
