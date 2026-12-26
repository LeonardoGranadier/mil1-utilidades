import { searchPoliticians } from './politicianSearch';

const person = (id: number, name: string, party: string, state: string) => ({ id, name, party, state, photo: '', page: '' });
const list = [person(1, 'Zé Álvaro', 'ABC', 'PR'), person(2, 'Ana Zélia', 'XYZ', 'PR'), person(3, 'Bia Costa', 'ABC', 'AC')];
const ids = (query: string, state = '') => searchPoliticians(list, query, state).map(({ id }) => id);

it('finds by name, party and state, in alphabetical order', () => {
  expect(ids('ze')).toEqual([2, 1]);
  expect(ids('alvaro ze')).toEqual([1]);
  expect(ids('abc')).toEqual([3, 1]);
  expect(ids('', 'PR')).toEqual([2, 1]);
  expect(ids('abc', 'PR')).toEqual([1]);
  expect(ids('ab')).toEqual([]);
  expect(ids(' ')).toEqual([]);
});
