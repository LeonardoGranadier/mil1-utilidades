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

describe('calculateCompoundInterest with deposits', () => {
  it('matches depositing at the end of each period, one by one', () => {
    let balance = 1000;
    for (let month = 0; month < 24; month += 1) balance = balance * 1.01 + 200;
    const result = calculateCompoundInterest(1000, 1, 24, 200);
    expect(result.total).toBeCloseTo(balance, 6);
    expect(result.invested).toBe(5800);
    expect(result.interest).toBeCloseTo(balance - 5800, 6);
  });

  it('just adds up without interest', () => {
    expect(calculateCompoundInterest(0, 0, 10, 50)).toEqual({ interest: 0, total: 500, invested: 500 });
  });
});
