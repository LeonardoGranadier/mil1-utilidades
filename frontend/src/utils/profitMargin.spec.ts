import { calculateMarginAndMarkup, priceFromMargin, priceFromMarkup } from './profitMargin';

describe('calculateMarginAndMarkup', () => {
  it('computes margin (over price) and markup (over cost) from cost and price', () => {
    // custo 50, preço 100: lucro 50 -> margem 50/100=50%, markup 50/50=100%
    expect(calculateMarginAndMarkup(50, 100)).toEqual({ marginPercent: 50, markupPercent: 100 });
  });

  it('handles zero cost/price without dividing by zero', () => {
    expect(calculateMarginAndMarkup(0, 0)).toEqual({ marginPercent: 0, markupPercent: 0 });
  });
});

describe('priceFromMargin', () => {
  it('derives the sale price from cost and a target margin over price', () => {
    // custo 50, margem alvo 50% sobre o preço -> preço = 50/(1-0.5) = 100
    expect(priceFromMargin(50, 50)).toEqual({ ok: true, price: 100 });
  });

  it('rejects a margin of 100% or more', () => {
    expect(priceFromMargin(50, 100).ok).toBe(false);
    expect(priceFromMargin(50, 150).ok).toBe(false);
  });
});

describe('priceFromMarkup', () => {
  it('derives the sale price from cost and a target markup over cost', () => {
    // custo 50, markup alvo 100% sobre o custo -> preço = 50*2 = 100
    expect(priceFromMarkup(50, 100)).toEqual({ ok: true, price: 100 });
  });
});
