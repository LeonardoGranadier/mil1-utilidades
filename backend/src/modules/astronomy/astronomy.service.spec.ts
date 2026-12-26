import { BadGatewayException } from '@nestjs/common';
import { estimateSize, parseMargin, parseTime } from './asteroids.parser.js';
import { AstronomyService } from './astronomy.service.js';

const fields = ['des', 'cd', 'dist', 'dist_min', 'dist_max', 'v_rel', 't_sigma_f', 'h', 'diameter', 'fullname'];
const row = ['2026 YP', '2026-Dec-27 10:05', '0.0036', '0.0035', '0.0037', '2.32', '00:08', '29.404', null, '       (2026 YP)'];
const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it('reads times, margins and sizes', () => {
  expect(parseTime('2026-Dec-26 04:50')).toBe('2026-12-26T04:50:00.000Z');
  expect(() => parseTime('26/12/2026')).toThrow();
  expect(['00:05', '< 00:01', '18:19', '2_04:30', null].map(parseMargin)).toEqual([5, 1, 1099, 3150, 0]);
  expect(estimateSize(22, null)!.min).toBeCloseTo(105.8, 0);
  expect(estimateSize(22, null)!.max).toBeCloseTo(236.6, 0);
  expect(estimateSize(22, 0.34)).toEqual({ min: 340, max: 340 });
  expect(estimateSize(null, null)).toBeNull();
});

it('asks NASA once and converts the distance to km', async () => {
  fetchMock.mockResolvedValue(Response.json({ count: 1, fields, data: [row] }));
  const service = new AstronomyService();
  const [[asteroid]] = await Promise.all([service.getAsteroids(), service.getAsteroids()]);

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(asteroid).toMatchObject({ id: '2026 YP', name: '2026 YP', time: '2026-12-27T10:05:00.000Z', timeMargin: 8, speed: 2.32 });
  expect(asteroid.distance).toBeCloseTo(538_552, 0);
});

it('accepts an empty list and refuses an unknown format, without keeping the failure', async () => {
  const service = new AstronomyService();
  fetchMock.mockResolvedValueOnce(Response.json({ count: 1, fields, data: [row.with(2, null)] }));
  await expect(service.getAsteroids()).rejects.toThrow(BadGatewayException);
  fetchMock.mockResolvedValueOnce(Response.json({ signature: {}, count: 0 }));
  expect(await service.getAsteroids()).toEqual([]);
});
