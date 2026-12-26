import { compare, fromBrazil, fromCountry } from './placeComparison';

const figure = (value: number, year = '2025') => ({ value, year });

describe('compare', () => {
  it('marks the larger side and how many times it is the other', () => {
    const [population] = compare([{ population: figure(300) }, { population: figure(100) }]);
    expect(population).toMatchObject({ larger: 0, ratio: 3 });
  });

  it('gives no ratio for percentages, near ties or zero', () => {
    const rows = compare([
      { urban: figure(90), area: figure(102), gdp: figure(5) },
      { urban: figure(30), area: figure(100), gdp: figure(0) },
    ]);
    expect(rows.map(({ metric, larger, ratio }) => [metric, larger, ratio])).toEqual([
      ['area', 0, null],
      ['gdp', 0, null],
      ['urban', 0, null],
    ]);
  });

  it('declares no winner in a tie or when one side has no data', () => {
    expect(compare([{ gdp: figure(5) }, { gdp: figure(5) }])[0].larger).toBeNull();
    expect(compare([{ gdp: figure(5) }, {}])[0]).toMatchObject({ larger: null, ratio: null, values: [figure(5), undefined] });
  });

  it('compares the largest of four places with the smallest one that has data', () => {
    const places = [{ gdp: figure(20) }, {}, { gdp: figure(60) }, { gdp: figure(10) }];
    expect(compare(places)[0]).toMatchObject({ larger: 2, ratio: 6 });
    expect(compare([...places.slice(0, 3), { gdp: figure(60) }])[0].larger).toBeNull();
  });
});

describe('sources', () => {
  it('computes density and leaves out what is missing', () => {
    expect(fromCountry({ population: figure(1000) }, 50).density?.value).toBe(20);
    expect(fromCountry({}, 50).density).toBeUndefined();
    expect(
      fromBrazil({ population: 100, populationYear: '2026', area: null, gdp: null, gdpYear: '' }),
    ).toEqual({ population: figure(100, '2026') });
  });
});
