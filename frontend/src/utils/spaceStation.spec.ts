import { nextOrbitTimestamps, parsePosition, POINTS_PER_REQUEST } from './spaceStation';
import { project, trackPath } from './worldProjection';

describe('parsePosition', () => {
  it('reads the position and rejects anything incomplete', () => {
    const raw = { latitude: -25.5, longitude: -33.5, altitude: 420, velocity: 27578, visibility: 'eclipsed' };
    expect(parsePosition(raw)).toEqual({ latitude: -25.5, longitude: -33.5, altitude: 420, velocity: 27578, daylight: false });
    expect(() => parsePosition({ ...raw, latitude: undefined as unknown as number })).toThrow();
  });
});

describe('nextOrbitTimestamps', () => {
  it('covers one orbit in order, within what the API accepts per request', () => {
    const groups = nextOrbitTimestamps(1000);
    groups.forEach((group) => expect(group.length).toBeLessThanOrEqual(POINTS_PER_REQUEST));
    const all = groups.flat();
    expect(all[0]).toBe(1000);
    expect(all.at(-1)).toBe(1000 + 93 * 60);
    expect(all).toEqual([...all].sort((a, b) => a - b));
  });
});

describe('world map', () => {
  it('projects the corners and the center', () => {
    expect(project({ latitude: 90, longitude: -180 })).toEqual({ x: 0, y: 0 });
    expect(project({ latitude: 0, longitude: 0 })).toEqual({ x: 500, y: 250 });
  });

  it('breaks the line at the date line, going either way', () => {
    const east = { latitude: 0, longitude: 170 };
    const west = { latitude: 0, longitude: -170 };
    expect(trackPath([east, west])).toBe('M972.2 250.0L1000 250.0M0 250.0L27.8 250.0');
    expect(trackPath([west, east])).toBe('M27.8 250.0L0 250.0M1000 250.0L972.2 250.0');
  });
});
