import { ZONE_CITIES } from '../features/geography/zoneCities';
import { dayDifference, instantOf, localOf, offsetAt } from './timeZones';

const at = (iso: string) => Date.parse(iso);

describe('time zones', () => {
  it('follows daylight saving time by date', () => {
    expect(offsetAt('America/New_York', at('2026-01-15T12:00Z'))).toBe(-300);
    expect(offsetAt('America/New_York', at('2026-07-15T12:00Z'))).toBe(-240);
    expect(offsetAt('Asia/Kolkata', at('2026-07-15T12:00Z'))).toBe(330);
    // O Brasil não tem horário de verão desde 2019.
    expect(offsetAt('America/Sao_Paulo', at('2018-12-15T12:00Z'))).toBe(-120);
    expect(offsetAt('America/Sao_Paulo', at('2026-12-15T12:00Z'))).toBe(-180);
  });

  it('turns a local time into an instant and back, also around a clock change', () => {
    expect(instantOf('2026-12-26T15:30', 'America/Sao_Paulo')).toBe(at('2026-12-26T18:30Z'));
    for (const local of ['2026-03-08T01:30', '2026-03-08T03:30', '2026-11-01T00:30', '2026-11-01T03:00']) {
      expect(localOf(instantOf(local, 'America/New_York')!, 'America/New_York')).toBe(local);
    }
  });

  it('refuses incomplete or absurd dates', () => {
    for (const text of ['', '2026-12-26', '2026-13-01T10:00', '0026-12-26T10:00', '12026-12-26T10:00']) {
      expect(instantOf(text, 'Asia/Tokyo')).toBeNull();
    }
  });

  it('counts calendar days between cities', () => {
    const instant = at('2026-12-31T18:00Z');
    expect(dayDifference(instant, 'Asia/Tokyo', 'America/Sao_Paulo')).toBe(1);
    expect(dayDifference(instant, 'America/Sao_Paulo', 'Asia/Tokyo')).toBe(-1);
    expect(dayDifference(instant, 'Europe/Lisbon', 'America/Sao_Paulo')).toBe(0);
  });

  it('lists only zones that exist, without repeating', () => {
    for (const [zone] of ZONE_CITIES) expect(Number.isFinite(offsetAt(zone, 0))).toBe(true);
    expect(new Set(ZONE_CITIES.map(([zone]) => zone)).size).toBe(ZONE_CITIES.length);
  });
});
