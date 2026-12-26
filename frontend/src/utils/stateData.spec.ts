import { filterCities, parseCities, parseStateFigures, type AggregateResponse } from './stateData';

const response = (rows: [string, string, string][], year = '2026'): AggregateResponse => [
  { resultados: [{ series: rows.map(([id, nome, value]) => ({ localidade: { id, nome }, serie: { [year]: value } })) }] },
];

describe('parseStateFigures', () => {
  it('joins the three tables and converts the GDP from thousands of reais', () => {
    const figures = parseStateFigures(
      response([['28', 'Sergipe', '2300000']]),
      response([['28', 'Sergipe', '21938.188']], '2022'),
      response([['28', 'Sergipe', '60000000']], '2023'),
    );
    expect(figures.get(28)).toEqual({ population: 2300000, populationYear: '2026', area: 21938.188, gdp: 60000000000, gdpYear: '2023' });
  });

  it('reads the IBGE markers for missing data as null, never as zero', () => {
    const figures = parseStateFigures(response([['28', 'Sergipe', '...']]), response([['28', 'Sergipe', '-']]), response([['11', 'Rondônia', '1']]));
    expect(figures.get(28)).toEqual({ population: null, populationYear: '2026', area: null, gdp: null, gdpYear: '' });
  });

  it('rejects an unexpected response', () => {
    expect(() => parseStateFigures([], [], [])).toThrow();
  });
});

describe('cities', () => {
  const cities = parseCities(
    response([
      ['1', 'Aracaju - SE', '600000'],
      ['2', "Itaporanga d'Ajuda - SE", '35000'],
      ['3', 'São Cristóvão (SE)', '95000'],
      ['4', 'Sem Dado - SE', '...'],
    ]),
  );

  it('drops the state suffix and sorts by population, missing data last', () => {
    expect(cities.map(({ name }) => name)).toEqual(['Aracaju', 'São Cristóvão', "Itaporanga d'Ajuda", 'Sem Dado']);
  });

  it('searches ignoring accents and case', () => {
    expect(filterCities(cities, ' sao cris ').map(({ name }) => name)).toEqual(['São Cristóvão']);
    expect(filterCities(cities, '')).toHaveLength(4);
  });
});
