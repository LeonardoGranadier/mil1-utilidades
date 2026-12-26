import { litPath, moonIllumination, nextPhases, phaseOfDay } from './moon';

const MINUTE = 60_000;

describe('moon', () => {
  // Observatório Naval dos EUA (aa.usno.navy.mil).
  it.each([
    ['2026-01-03T10:03Z', 'full'],
    ['2026-01-10T15:48Z', 'last'],
    ['2026-01-18T19:52Z', 'new'],
    ['2026-07-14T09:43Z', 'new'],
    ['2027-02-28T05:16Z', 'last'],
  ])('finds the phase of %s', (iso, phase) => {
    const official = Date.parse(iso);
    const [event] = nextPhases(official - 60 * MINUTE, 1);
    expect(event.phase).toBe(phase);
    expect(Math.abs(event.time - official)).toBeLessThan(2 * MINUTE);
  });

  it('lists phases in order, without skipping', () => {
    const events = nextPhases(Date.parse('2026-01-01T00:00Z'), 8);
    expect(events.map(({ phase }) => phase)).toEqual(['full', 'last', 'new', 'first', 'full', 'last', 'new', 'first']);
    for (let i = 1; i < 8; i += 1) expect((events[i].time - events[i - 1].time) / 86_400_000).toBeGreaterThan(6);
  });

  it('names the principal phase only on its day', () => {
    const day = (iso: string) => phaseOfDay(Date.parse(`${iso}T03:00Z`), Date.parse(`${iso}T03:00Z`) + 86_400_000);
    expect(['2026-01-02', '2026-01-03', '2026-01-04', '2026-01-12', '2026-01-20'].map(day)).toEqual([
      'waxingGibbous', 'full', 'waningGibbous', 'waningCrescent', 'waxingCrescent',
    ]);
  });

  it('measures the lit part', () => {
    expect(moonIllumination(Date.parse('2026-01-03T10:03Z'))).toBeGreaterThan(0.99);
    expect(moonIllumination(Date.parse('2026-01-18T19:52Z'))).toBeLessThan(0.01);
    expect(moonIllumination(Date.parse('2026-01-10T15:48Z'))).toBeCloseTo(0.5, 1);
  });

  it('draws the lit side on the left while waxing, as seen from the south', () => {
    expect(litPath(0.25, true)).toBe('M50 0A50 50 0 0 0 50 100A25.00 50 0 0 1 50 0Z');
    expect(litPath(0.75, false)).toBe('M50 0A50 50 0 0 1 50 100A25.00 50 0 0 1 50 0Z');
  });
});
