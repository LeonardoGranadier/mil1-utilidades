import { arithmeticMean, weightedMean } from './average';

describe('arithmeticMean', () => {
  it('computes the simple average', () => {
    expect(arithmeticMean([2, 4, 6])).toEqual({ ok: true, average: 4 });
  });

  it('returns an error for an empty list', () => {
    expect(arithmeticMean([])).toEqual({ ok: false, error: 'Informe pelo menos 1 número.' });
  });
});

describe('weightedMean', () => {
  it('computes the weighted average', () => {
    // nota 8 com peso 2, nota 5 com peso 1 => (16+5)/3 = 7
    const result = weightedMean([{ value: 8, weight: 2 }, { value: 5, weight: 1 }]);
    expect(result).toEqual({ ok: true, average: 7 });
  });

  it('returns an error when total weight is zero', () => {
    const result = weightedMean([{ value: 8, weight: 0 }, { value: 5, weight: 0 }]);
    expect(result.ok).toBe(false);
  });

  it('returns an error for an empty list', () => {
    expect(weightedMean([]).ok).toBe(false);
  });
});
