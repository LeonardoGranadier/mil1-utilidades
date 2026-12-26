import { airLevel, parseAirQuality } from './airQuality';

const raw = {
  current: { time: '2026-12-26T13:00', us_aqi: 72, pm2_5: 3.8, pm10: null, ozone: 145, nitrogen_dioxide: 1.9 },
  hourly: {
    time: ['2026-12-26T09:00', '2026-12-26T13:00', '2026-12-26T16:00', '2026-12-27T05:00', '2026-12-27T15:00'],
    us_aqi: [180, 72, 90, null, 110],
  },
};

describe('air quality', () => {
  it('keeps the worst hour still ahead, by day', () => {
    const data = parseAirQuality(raw);
    expect(data.pollutants).toEqual({ pm25: 3.8, pm10: null, ozone: 145, nitrogenDioxide: 1.9 });
    expect(data.worst).toEqual([
      { date: '2026-12-26', time: '2026-12-26T16:00', index: 90 },
      { date: '2026-12-27', time: '2026-12-27T15:00', index: 110 },
    ]);
  });

  it('refuses an answer without the index', () => {
    for (const wrong of [null, {}, { ...raw, current: { ...raw.current, us_aqi: null } }, { ...raw, hourly: undefined }]) {
      expect(() => parseAirQuality(wrong)).toThrow();
    }
  });

  it('classifies by the official limits', () => {
    expect([0, 50, 51, 100, 101, 150, 151, 200, 201, 300, 301].map(airLevel)).toEqual([
      'good', 'good', 'moderate', 'moderate', 'sensitive', 'sensitive', 'unhealthy', 'unhealthy', 'veryUnhealthy', 'veryUnhealthy', 'hazardous',
    ]);
  });
});
