import { generateRandomNumbers } from './randomNumberGenerator';

describe('generateRandomNumbers', () => {
  it('generates the requested quantity within range', () => {
    const result = generateRandomNumbers({ min: 1, max: 10, quantity: 5, unique: false, decimals: 0 });
    expect(result.ok).toBe(true);
    const numbers = (result as { ok: true; numbers: number[] }).numbers;
    expect(numbers).toHaveLength(5);
    numbers.forEach((n) => {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(10);
      expect(Number.isInteger(n)).toBe(true);
    });
  });

  it('generates unique numbers when requested', () => {
    const result = generateRandomNumbers({ min: 1, max: 1000, quantity: 50, unique: true, decimals: 0 });
    expect(result.ok).toBe(true);
    const numbers = (result as { ok: true; numbers: number[] }).numbers;
    expect(new Set(numbers).size).toBe(50);
  });

  it('respects the decimal places', () => {
    const result = generateRandomNumbers({ min: 0, max: 1, quantity: 5, unique: false, decimals: 2 });
    expect(result.ok).toBe(true);
    const numbers = (result as { ok: true; numbers: number[] }).numbers;
    numbers.forEach((n) => expect(n.toString().split('.')[1]?.length ?? 0).toBeLessThanOrEqual(2));
  });

  it('rejects when min is greater than max', () => {
    expect(generateRandomNumbers({ min: 10, max: 1, quantity: 1, unique: false, decimals: 0 }).ok).toBe(false);
  });

  it('rejects an impossible unique request (range too small)', () => {
    const result = generateRandomNumbers({ min: 1, max: 3, quantity: 10, unique: true, decimals: 0 });
    expect(result).toEqual({ ok: false, error: 'few' });
  });

  it('rejects a limit that is not a number, instead of drawing NaN', () => {
    expect(generateRandomNumbers({ min: NaN, max: 3, quantity: 1, unique: false, decimals: 0 })).toEqual({ ok: false, error: 'range' });
  });

  it('rejects an invalid quantity', () => {
    expect(generateRandomNumbers({ min: 1, max: 10, quantity: 0, unique: false, decimals: 0 }).ok).toBe(false);
    expect(generateRandomNumbers({ min: 1, max: 10, quantity: 2000, unique: false, decimals: 0 }).ok).toBe(false);
  });

  // ADR-079: antes, o mínimo e o máximo saíam com metade da chance dos outros.
  it('gives every integer in the range the same chance, endpoints included', () => {
    const counts = new Map<number, number>();
    for (let i = 0; i < 200; i++) {
      const result = generateRandomNumbers({ min: 1, max: 5, quantity: 1000, unique: false, decimals: 0 });
      for (const n of (result as { ok: true; numbers: number[] }).numbers) counts.set(n, (counts.get(n) ?? 0) + 1);
    }

    expect([...counts.keys()].sort()).toEqual([1, 2, 3, 4, 5]);
    for (const count of counts.values()) {
      // 200 mil sorteios: esperado 20% cada; o bug antigo dava 12,5% nos extremos.
      expect(count / 200_000).toBeGreaterThan(0.19);
      expect(count / 200_000).toBeLessThan(0.21);
    }
  });

  it('can draw every number of a small range without repeating (all of them)', () => {
    const result = generateRandomNumbers({ min: 1, max: 1000, quantity: 1000, unique: true, decimals: 0 });
    expect(result.ok).toBe(true);
    expect(new Set((result as { ok: true; numbers: number[] }).numbers).size).toBe(1000);
  });

  it('draws decimals on the right grid, with both endpoints reachable', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 50; i++) {
      const result = generateRandomNumbers({ min: 0.1, max: 0.3, quantity: 100, unique: false, decimals: 1 });
      (result as { ok: true; numbers: number[] }).numbers.forEach((n) => seen.add(n));
    }
    expect([...seen].sort()).toEqual([0.1, 0.2, 0.3]);
  });

  it('rejects a range with no number at that precision', () => {
    expect(generateRandomNumbers({ min: 1.2, max: 1.3, quantity: 1, unique: false, decimals: 0 })).toEqual({
      ok: false,
      error: 'none',
    });
  });
});
