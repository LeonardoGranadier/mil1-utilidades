import type { Politician } from '../services/congress';

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Por nome ou partido e por estado, sempre em ordem alfabética. Sem nenhum dos
 * dois, não traz ninguém: a lista toda não ajuda. */
export function searchPoliticians(list: Politician[], query: string, state: string): Politician[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0 && state === '') return [];
  return list
    .filter((person) => {
      if (state !== '' && person.state !== state) return false;
      const parts = normalize(person.name).split(/\s+/);
      const party = normalize(person.party);
      return words.every((word) => party === word || parts.some((part) => part.startsWith(word)));
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
