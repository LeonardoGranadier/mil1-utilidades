import { compareFuels, parseFuelPrice } from './fuelComparison';

describe('compareFuels', () => {
  it('uses the 70% rule without consumption', () => {
    expect(compareFuels(3.9, 6).best).toBe('ethanol');
    expect(compareFuels(4.5, 6).best).toBe('gasoline');
    expect(compareFuels(4.2, 6).best).toBe('tie');
    expect(compareFuels(3.9, 6).maxEthanolPrice).toBeCloseTo(4.2);
    expect(compareFuels(3.9, 6).costPerKm).toBeNull();
  });

  it('uses the real consumption of the car when given', () => {
    // 75%: com 4,40 contra 6,00 (73%) o etanol ganha, ao contrário da regra dos 70%.
    const result = compareFuels(4.4, 6, { ethanol: 9, gasoline: 12 });
    expect(result.best).toBe('ethanol');
    expect(result.costPerKm!.ethanol).toBeCloseTo(0.4889, 4);
    expect(result.costPerKm!.gasoline).toBeCloseTo(0.5);
    expect(compareFuels(4.4, 6).best).toBe('gasoline');
  });
});

describe('parseFuelPrice', () => {
  it.each([
    ['5,89', 5.89],
    ['5,899', 5.899],
    ['5.899', 5.899],
    ['5.89', 5.89],
    ['6', 6],
  ])('%s', (raw, expected) => {
    expect(parseFuelPrice(raw)).toBe(expected);
  });

  it('refuses text', () => {
    expect(parseFuelPrice('abc')).toBeNaN();
  });
});
