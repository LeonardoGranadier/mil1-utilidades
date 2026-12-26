import { BRAZIL_STATES } from './brazilStates';
import { COUNTRIES, type Continent } from './countries';

export interface Capital {
  id: string;
  place: { pt: string; en: string };
  capital: { pt: string; en: string };
  group: Continent | 'brazil';
}

// Capital disputada: o IBGE informa Tel Aviv, Israel declara Jerusalém.
const DISPUTED = ['IL'];

function words(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 4);
}

/** O nome do lugar entrega a resposta, como em "México" ou "Argélia/Argel". */
function givesAway(place: string, capital: string): boolean {
  return words(place).some((a) => words(capital).some((b) => a.slice(0, 4) === b.slice(0, 4)));
}

export const CAPITALS: Capital[] = [
  ...COUNTRIES.filter(({ code }) => !DISPUTED.includes(code)).map(
    ({ code, name, capital, continent }): Capital => ({ id: code, place: name, capital, group: continent }),
  ),
  ...BRAZIL_STATES.map(
    ({ uf, name, capital }): Capital => ({
      id: `BR-${uf}`,
      place: { pt: name, en: name },
      capital: { pt: capital, en: capital },
      group: 'brazil',
    }),
  ),
].filter(({ place, capital }) => !givesAway(place.pt, capital.pt) && !givesAway(place.en, capital.en));
