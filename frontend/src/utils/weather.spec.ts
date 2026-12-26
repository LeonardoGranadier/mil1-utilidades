import { parseForecast, skyOf } from './weather';

const raw = {
  current: { time: '2026-12-26T12:45', temperature_2m: 33.1, apparent_temperature: 34.5, relative_humidity_2m: 36, weather_code: 1, wind_speed_10m: 14.8, is_day: 1 },
  hourly: {
    time: ['2026-12-26T11:00', '2026-12-26T12:00', '2026-12-26T13:00', '2026-12-26T14:00', '2026-12-26T15:00'],
    temperature_2m: [30, 32, 33, null, 31],
    precipitation_probability: [0, 0, 10, 20, null],
    weather_code: [0, 0, 2, 3, 95],
    is_day: [1, 1, 1, 1, 0],
  },
  daily: {
    time: ['2026-12-26', '2026-12-27'],
    temperature_2m_min: [18, null],
    temperature_2m_max: [33, 30],
    precipitation_sum: [4.2, 0],
    precipitation_probability_max: [60, 0],
    uv_index_max: [11.3, 9],
    weather_code: [80, 0],
  },
};

describe('parseForecast', () => {
  it('starts at the next hour and skips what has no temperature', () => {
    const { now, hours, days } = parseForecast(raw);
    expect(now).toMatchObject({ temperature: 33.1, feelsLike: 34.5, sky: 'clear', isDay: true });
    expect(hours).toEqual([
      { time: '2026-12-26T13:00', temperature: 33, rainChance: 10, sky: 'partly', isDay: true },
      { time: '2026-12-26T15:00', temperature: 31, rainChance: null, sky: 'storm', isDay: false },
    ]);
    expect(days).toEqual([{ date: '2026-12-26', min: 18, max: 33, rainChance: 60, rain: 4.2, uv: 11.3, sky: 'rain' }]);
  });

  it('refuses another format', () => {
    for (const wrong of [null, {}, { error: true, reason: 'x' }, { ...raw, current: { ...raw.current, temperature_2m: null } }]) {
      expect(() => parseForecast(wrong)).toThrow();
    }
  });
});

it('groups the WMO codes', () => {
  expect([0, 2, 3, 48, 55, 65, 81, 75, 86, 96].map(skyOf)).toEqual([
    'clear', 'partly', 'cloudy', 'fog', 'drizzle', 'rain', 'rain', 'snow', 'snow', 'storm',
  ]);
  expect(skyOf(null)).toBeNull();
  expect(skyOf(40)).toBeNull();
});
