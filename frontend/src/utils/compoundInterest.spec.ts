import { calculateCompoundInterest } from './compoundInterest';

describe('calculateCompoundInterest', () => {
  it('computes compound interest over multiple periods', () => {
    // R$1000, 10% ao mês, 2 meses => 1000*1.1^2 = 1210
    const result = calculateCompoundInterest(1000, 10, 2);
    expect(result.total).toBeCloseTo(1210, 6);
    expect(result.interest).toBeCloseTo(210, 6);
  });

  it('returns zero interest for zero periods', () => {
    const result = calculateCompoundInterest(1000, 10, 0);
    expect(result.total).toBe(1000);
    expect(result.interest).toBe(0);
  });

  it('compounds more than simple interest for the same rate/periods', () => {
    const compound = calculateCompoundInterest(1000, 5, 12).total;
    const linear = 1000 * (1 + (5 * 12) / 100);
    expect(compound).toBeGreaterThan(linear);
  });
});
