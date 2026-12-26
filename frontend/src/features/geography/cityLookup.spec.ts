import { searchCities } from './cityLookup';

const labels = (query: string) => searchCities(query).map(({ name, uf }) => `${name}-${uf}`);

describe('searchCities', () => {
  it('ignores accents, case and punctuation, with exact names first', () => {
    expect(labels('sao paulo')[0]).toBe('São Paulo-SP');
    expect(labels('OLHO D AGUA DAS FLORES')).toEqual(["Olho d'Água das Flores-AL"]);
    expect(labels('campinas')[0]).toBe('Campinas-SP');
  });

  it('accepts the state to tell homonyms apart', () => {
    expect(new Set(labels('bom jesus')).size).toBeGreaterThan(3);
    expect(labels('bom jesus rs')[0]).toBe('Bom Jesus-RS');
  });

  it('finds by IBGE code, full or partial', () => {
    expect(labels('3509502')).toEqual(['Campinas-SP']);
    expect(searchCities('35').every(({ id }) => String(id).startsWith('35'))).toBe(true);
  });

  it('gives nothing for too little text or an unknown city', () => {
    expect(searchCities('a')).toEqual([]);
    expect(searchCities('xyzxyz')).toEqual([]);
  });
});
