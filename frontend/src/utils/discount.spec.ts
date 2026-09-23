import { calculateDiscountFromFinalPrice, calculateDiscountFromPercent } from './discount';

describe('calculateDiscountFromPercent', () => {
  it('applies a percent discount to a price', () => {
    expect(calculateDiscountFromPercent(200, 25)).toEqual({ finalPrice: 150, savings: 50, discountPercent: 25 });
  });
});

describe('calculateDiscountFromFinalPrice', () => {
  it('derives the discount percent from original and final price', () => {
    expect(calculateDiscountFromFinalPrice(200, 150)).toEqual({ finalPrice: 150, savings: 50, discountPercent: 25 });
  });

  it('handles a zero original price without dividing by zero', () => {
    expect(calculateDiscountFromFinalPrice(0, 0)).toEqual({ finalPrice: 0, savings: 0, discountPercent: 0 });
  });
});
