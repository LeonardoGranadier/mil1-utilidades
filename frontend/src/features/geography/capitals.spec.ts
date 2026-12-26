import { QUIZ_OPTIONS } from '../../utils/quiz';
import { CAPITALS } from './capitals';

const has = (id: string) => CAPITALS.some((item) => item.id === id);

describe('CAPITALS', () => {
  it('leaves out names that give the answer away, and the disputed one', () => {
    for (const id of ['MX', 'SG', 'DZ', 'TN', 'BR', 'GW', 'ST', 'IL', 'BR-SP', 'BR-RJ']) expect([id, has(id)]).toEqual([id, false]);
    for (const id of ['FR', 'JP', 'AU', 'PT', 'BR-AC', 'BR-MS', 'BR-RS']) expect([id, has(id)]).toEqual([id, true]);
  });

  it('has enough places in every group, and no repeated capital', () => {
    const names = [...new Set(CAPITALS.map(({ group }) => group))];
    expect(names).toHaveLength(6);
    for (const name of names) {
      const items = CAPITALS.filter(({ group }) => group === name);
      expect(items.length).toBeGreaterThanOrEqual(QUIZ_OPTIONS + 4);
      expect(new Set(items.map(({ capital }) => capital.pt)).size).toBe(items.length);
    }
  });
});
