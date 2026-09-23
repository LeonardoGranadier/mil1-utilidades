import { applyPercentChange, percentOf, whatPercentIs } from './percentage';

describe('percentOf', () => {
  it('computes X% of Y', () => {
    expect(percentOf(20, 50)).toBe(10);
    expect(percentOf(50, 200)).toBe(100);
  });
});

describe('whatPercentIs', () => {
  it('computes what % a part is of a total', () => {
    expect(whatPercentIs(10, 50)).toBe(20);
    expect(whatPercentIs(25, 200)).toBe(12.5);
  });

  it('returns NaN when total is 0', () => {
    expect(whatPercentIs(10, 0)).toBeNaN();
  });
});

describe('applyPercentChange', () => {
  it('increases a value by a percentage', () => {
    expect(applyPercentChange(100, 10, 'increase')).toBeCloseTo(110, 10);
  });

  it('decreases a value by a percentage', () => {
    expect(applyPercentChange(100, 10, 'decrease')).toBe(90);
  });
});
