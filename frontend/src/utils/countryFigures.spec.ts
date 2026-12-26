import { parseCountryFigures } from './countryFigures';

describe('parseCountryFigures', () => {
  it('reads each figure with its own year and leaves out what is missing', () => {
    const figures = parseCountryFigures([
      { page: 1 },
      [
        { indicator: { id: 'SP.POP.TOTL' }, date: '2025', value: 45851378 },
        { indicator: { id: 'IT.NET.USER.ZS' }, date: '2004', value: 0 },
        { indicator: { id: 'NY.GDP.MKTP.CD' }, date: '2025', value: null },
      ],
    ]);
    expect(figures).toEqual({ population: { value: 45851378, year: '2025' }, internet: { value: 0, year: '2004' } });
  });

  it('rejects the error format instead of showing an empty country', () => {
    expect(() => parseCountryFigures([{ message: [{ id: '120' }] }])).toThrow();
    expect(() => parseCountryFigures({})).toThrow();
  });
});
