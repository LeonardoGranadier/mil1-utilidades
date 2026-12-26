import { getSunTimes, getYearExtremes, todayAt } from './sunTimes';

const clock = (minutes: number) => {
  const total = Math.round(minutes);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
const PORTO_ALEGRE = { latitude: -30.03, longitude: -51.23, utcOffset: -3 };
const CRUZEIRO_DO_SUL = { latitude: -7.63, longitude: -72.67, utcOffset: -5 };
const BOA_VISTA = { latitude: 2.82, longitude: -60.67, utcOffset: -4 };

describe('getSunTimes', () => {
  // Valores do Observatório Naval dos EUA (aa.usno.navy.mil).
  it.each([
    ['2026-06-21', PORTO_ALEGRE, ['06:54', '07:20', '12:27', '17:33', '17:59']],
    ['2026-12-26', PORTO_ALEGRE, ['04:56', '05:23', '12:26', '19:28', '19:55']],
    ['2026-06-21', CRUZEIRO_DO_SUL, ['05:39', '06:02', '11:53', '17:43', '18:06']],
    ['2027-03-20', BOA_VISTA, ['05:46', '06:07', '12:10', '18:13', '18:34']],
  ])('matches the US Naval Observatory on %s', (date, place, expected) => {
    const { dawn, sunrise, noon, sunset, dusk } = getSunTimes(date, place);
    expect([dawn, sunrise, noon, sunset, dusk].map(clock)).toEqual(expected);
  });
});

describe('getYearExtremes', () => {
  it('finds the solstices, which swap across the equator', () => {
    const south = getYearExtremes('2026-05-01', PORTO_ALEGRE);
    expect(south.longest.date).toMatch(/^2026-12-2[0-3]$/);
    expect(south.shortest.date).toMatch(/^2026-06-2[0-2]$/);
    expect(getYearExtremes('2026-05-01', BOA_VISTA).longest.date).toMatch(/^2026-06-2/);
  });
});

describe('todayAt', () => {
  it('uses the city time zone, not the browser one', () => {
    const now = Date.parse('2026-12-27T04:30:00Z');
    expect(todayAt(-3, now)).toBe('2026-12-27');
    expect(todayAt(-5, now)).toBe('2026-12-26');
  });
});
