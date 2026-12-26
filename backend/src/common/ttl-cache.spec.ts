import { TtlCache } from './ttl-cache.js';

describe('TtlCache', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shares one call and expires', async () => {
    vi.useFakeTimers();
    const cache = new TtlCache();
    const load = vi.fn().mockResolvedValue(1);
    await Promise.all([cache.get('a', 1000, load), cache.get('a', 1000, load)]);
    expect(load).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1001);
    await cache.get('a', 1000, load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not keep failures', async () => {
    const cache = new TtlCache();
    const load = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue(2);
    await expect(cache.get('a', 1000, load)).rejects.toThrow('x');
    await expect(cache.get('a', 1000, load)).resolves.toBe(2);
  });

  it('drops the oldest entry when full', async () => {
    const cache = new TtlCache(2);
    const load = vi.fn().mockResolvedValue(0);
    for (const key of ['a', 'b', 'c', 'b', 'a']) await cache.get(key, 1000, load);
    expect(load).toHaveBeenCalledTimes(4);
  });
});
