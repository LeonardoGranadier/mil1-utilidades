import { estimateSolar, parseSunlight } from './solarEnergy';

const response = (value: unknown) => ({
  properties: {
    parameter: {
      ALLSKY_SFC_SW_DWN: { JAN: 5, FEB: 5, MAR: 5, APR: 5, MAY: 5, JUN: value, JUL: 5, AUG: 5, SEP: 5, OCT: 5, NOV: 5, DEC: 5, ANN: 5 },
    },
  },
});

it('reads the 12 months and refuses "no data"', () => {
  expect(parseSunlight(response(3))).toEqual([5, 5, 5, 5, 5, 3, 5, 5, 5, 5, 5, 5]);
  expect(() => parseSunlight(response(-999))).toThrow();
  expect(() => parseSunlight(null)).toThrow();
});

it('covers the whole use with the fewest panels', () => {
  // 5 kWh/m² por dia × 365,25 × 0,55 kW × 0,75 ÷ 12 = 62,78 kWh por placa e mês.
  const estimate = estimateSolar(Array(12).fill(5), 300);
  expect(estimate.panels).toBe(5);
  expect(estimate.power).toBeCloseTo(2.75);
  expect(estimate.area).toBeCloseTo(13);
  expect(estimate.average).toBeCloseTo(313.9, 1);
  expect(estimateSolar(Array(12).fill(5), 1).panels).toBe(1);
});
