import { BRAZIL_CITIES } from './brazilCities';
import { BRAZIL_STATES } from './brazilStates';

export interface FoundCity {
  /** Código do IBGE. */
  id: number;
  name: string;
  uf: string;
  latitude: number;
  longitude: number;
  ddd: number;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const CITIES = BRAZIL_STATES.flatMap(({ id: stateId, uf, capital }) =>
  BRAZIL_CITIES[stateId].map(([name, latitude, longitude, , id, ddd]) => ({
    city: { id, name, uf, latitude, longitude, ddd } satisfies FoundCity,
    key: normalize(name),
    full: normalize(`${name} ${uf}`),
    capital: name === capital,
  })),
);

/** Busca por nome ("sao jose sp" também vale) ou código do IBGE. Primeiro os
 * nomes iguais, depois os que começam pelo texto; capitais na frente. */
export function searchCities(query: string, limit = 8): FoundCity[] {
  const wanted = normalize(query);
  if (wanted.length < 2) return [];
  if (/^\d+$/.test(wanted)) {
    return CITIES.filter(({ city }) => String(city.id).startsWith(wanted))
      .slice(0, limit)
      .map(({ city }) => city);
  }
  const words = wanted.split(' ');
  const rank = ({ key, full }: (typeof CITIES)[number]) =>
    key === wanted || full === wanted ? 0 : key.startsWith(wanted) ? 1 : key.includes(wanted) ? 2 : 3;
  return CITIES.filter(({ full }) => words.every((word) => full.includes(word)))
    .sort(
      (a, b) =>
        rank(a) - rank(b) || Number(b.capital) - Number(a.capital) || a.city.name.localeCompare(b.city.name, 'pt-BR'),
    )
    .slice(0, limit)
    .map(({ city }) => city);
}
