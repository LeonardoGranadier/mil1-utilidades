import { calculateSimpleInterest } from './simpleInterest';

describe('calculateSimpleInterest', () => {
  it('computes simple interest over multiple periods', () => {
    // R$1000, 2% ao mês, 6 meses => juros = 1000*0.02*6 = 120
    expect(calculateSimpleInterest(1000, 2, 6)).toEqual({ interest: 120, total: 1120 });
  });

  it('returns zero interest for zero periods', () => {
    expect(calculateSimpleInterest(1000, 2, 0)).toEqual({ interest: 0, total: 1000 });
  });
});
