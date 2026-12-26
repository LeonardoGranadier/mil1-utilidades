import { existsSync } from 'node:fs';
import { COUNTRIES } from './countries';

describe('COUNTRIES', () => {
  it('has the 193 UN members, each complete and with its flag file', () => {
    expect(new Set(COUNTRIES.map(({ code }) => code)).size).toBe(193);
    for (const { code, name, capital, area, languages, currencies } of COUNTRIES) {
      expect(name.pt && name.en && capital.pt && capital.en, code).toBeTruthy();
      expect(capital.pt, code).not.toMatch(/[()]/);
      expect(area, code).toBeGreaterThan(0);
      expect(languages.pt.length * currencies.pt.length, code).toBeGreaterThan(0);
      expect(existsSync(`public/flags/${code.toLowerCase()}.webp`), code).toBe(true);
    }
  });

  // O Chrome não conhece todos os idiomas: "nr" e "ss" apareciam na tela.
  it('has written-out language and currency names, never codes', () => {
    for (const { code, languages, currencies } of COUNTRIES) {
      for (const name of [...languages.pt, ...languages.en, ...currencies.pt, ...currencies.en]) {
        expect(name, code).not.toMatch(/^([a-z]{2,3}|[A-Z]{3})$/);
      }
    }
  });

  it('keeps the corrections over the outdated source', () => {
    const currencies = (code: string) => COUNTRIES.find((country) => country.code === code)?.currencies.en;
    expect(currencies('HR')).toEqual(['Euro']);
    expect(currencies('BG')).toEqual(['Euro']);
    expect(currencies('BR')).toEqual(['Brazilian Real']);
  });
});
