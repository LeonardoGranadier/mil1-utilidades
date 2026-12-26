import { normalizeName, parseNameFigures } from './namePopularity';

it('normalizes a first name, and refuses the rest', () => {
  expect(normalizeName('  João ')).toBe('joao');
  expect(normalizeName('CONCEIÇÃO')).toBe('conceicao');
  for (const wrong of ['', 'a', 'Ana Clara', 'maria2', '../x', 'a|b']) expect(normalizeName(wrong)).toBeNull();
});

describe('parseNameFigures', () => {
  const raw = { frequencia: 100, percent: 0.2, rank: 29, homens: 90, mulheres: 10, idade: 25, decadas: [{ '1940': 60 }, { '1930': 40 }] };

  it('reads the figures, with decades in order', () => {
    expect(parseNameFigures(raw)).toEqual({
      total: 100, percent: 0.2, rank: 29, men: 90, women: 10, medianAge: 25,
      decades: [{ decade: 1930, people: 40 }, { decade: 1940, people: 60 }],
    });
  });

  it('refuses another format', () => {
    for (const wrong of [null, {}, [], { ...raw, frequencia: 0 }, { ...raw, decadas: undefined }]) {
      expect(() => parseNameFigures(wrong)).toThrow();
    }
  });
});
