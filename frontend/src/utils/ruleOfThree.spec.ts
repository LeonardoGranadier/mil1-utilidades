import { ruleOfThree } from './ruleOfThree';

describe('ruleOfThree', () => {
  it('solves a direct proportion (2kg = R$10, how much for 5kg?)', () => {
    expect(ruleOfThree(2, 10, 5, 'direct')).toBe(25);
  });

  it('solves an inverse proportion (4 workers take 6 days, 8 workers take ? days)', () => {
    expect(ruleOfThree(4, 6, 8, 'inverse')).toBe(3);
  });

  it('returns NaN for a division by zero', () => {
    expect(ruleOfThree(0, 10, 5, 'direct')).toBeNaN();
    expect(ruleOfThree(4, 6, 0, 'inverse')).toBeNaN();
  });
});
