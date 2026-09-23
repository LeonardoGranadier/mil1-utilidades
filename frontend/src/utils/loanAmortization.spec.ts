import { calculateLoanAmortization } from './loanAmortization';

describe('calculateLoanAmortization', () => {
  it('computes a fixed installment via the Tabela Price formula', () => {
    const result = calculateLoanAmortization(1000, 2, 12);
    expect(result.ok).toBe(true);
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.installment).toBeCloseTo(94.5596, 3);
    expect(ok.totalPaid).toBeCloseTo(1134.7152, 3);
    expect(ok.totalInterest).toBeCloseTo(134.7152, 3);
  });

  it('divides principal evenly when the rate is 0', () => {
    const result = calculateLoanAmortization(1200, 0, 12);
    expect(result).toEqual({ ok: true, installment: 100, totalPaid: 1200, totalInterest: 0 });
  });

  it('rejects a non-positive principal', () => {
    expect(calculateLoanAmortization(0, 2, 12).ok).toBe(false);
    expect(calculateLoanAmortization(-100, 2, 12).ok).toBe(false);
  });

  it('rejects a non-integer or non-positive installment count', () => {
    expect(calculateLoanAmortization(1000, 2, 0).ok).toBe(false);
    expect(calculateLoanAmortization(1000, 2, 5.5).ok).toBe(false);
  });

  it('rejects a negative rate', () => {
    expect(calculateLoanAmortization(1000, -1, 12).ok).toBe(false);
  });
});
