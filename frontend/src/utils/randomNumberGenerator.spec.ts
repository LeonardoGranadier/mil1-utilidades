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
    expect(result).toEqual({ ok: false, error: 'O intervalo não tem números inteiros suficientes para essa quantidade sem repetir.' });
  });

  it('rejects an invalid quantity', () => {
    expect(generateRandomNumbers({ min: 1, max: 10, quantity: 0, unique: false, decimals: 0 }).ok).toBe(false);
    expect(generateRandomNumbers({ min: 1, max: 10, quantity: 2000, unique: false, decimals: 0 }).ok).toBe(false);
  });
});
