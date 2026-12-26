import { COUNTRIES } from '../features/geography/countries';
import { COUNTRY_SHAPES } from '../features/geography/countryShapes';
import { nearestDot, REGION_BOXES } from './mapRegions';

describe('nearestDot', () => {
  const dots = [
    { code: 'AA', x: 10, y: 10 },
    { code: 'BB', x: 14, y: 10 },
  ];
  it('picks the closest dot within reach', () => {
    expect(nearestDot(dots, 13, 10, 5)?.code).toBe('BB');
    expect(nearestDot(dots, 30, 10, 5)).toBeNull();
  });
});

describe('country shapes', () => {
  it('has a shape for every country of the list', () => {
    const drawn = new Set(COUNTRY_SHAPES.map(({ code }) => code));
    expect(COUNTRIES.filter(({ code }) => !drawn.has(code))).toEqual([]);
  });

  it('fits every small country in the box of its continent', () => {
    for (const { code, dot } of COUNTRY_SHAPES) {
      if (!dot) continue;
      const { continent } = COUNTRIES.find((country) => country.code === code)!;
      const [left, top, width, height] = REGION_BOXES[continent];
      const x = continent === 'oceania' && dot[0] < 500 ? dot[0] + 1000 : dot[0];
      expect([code, x > left && x < left + width && dot[1] > top && dot[1] < top + height]).toEqual([code, true]);
    }
  });
});
