import { compareSavings, incomeTaxRate } from './savings';

const input = { amount: 1000, months: 12, cdiShare: 100, cdi: 13.65, savings: 0.67 };

it('taxes less over time', () => {
  expect([1, 5, 6, 11, 12, 23, 24, 60].map(incomeTaxRate)).toEqual([0.225, 0.225, 0.2, 0.2, 0.175, 0.175, 0.15, 0.15]);
});

describe('compareSavings', () => {
  it('in one year, 100% of the CDI earns exactly the CDI, minus the tax', () => {
    const result = compareSavings(input);
    expect(result.tax).toBeCloseTo(136.5 * 0.175, 6);
    expect(result.cdbTotal).toBeCloseTo(1000 + 136.5 * 0.825, 6);
    expect(result.savingsTotal).toBeCloseTo(1000 * 1.0067 ** 12, 6);
  });

  it.each([1, 7, 12, 36, 360])('ties when the CDB pays the break-even share, over %d months', (months) => {
    const { breakEven } = compareSavings({ ...input, months });
    const tie = compareSavings({ ...input, months, cdiShare: breakEven });
    expect(tie.cdbTotal / tie.savingsTotal).toBeCloseTo(1, 9);
  });
});
