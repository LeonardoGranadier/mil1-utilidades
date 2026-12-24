import { splitBill } from './splitBill';

const base = { total: 100, drinks: 0, servicePercent: 0, people: 4, drinkers: 4 };

describe('splitBill', () => {
  it('splits evenly with the 10% service', () => {
    expect(splitBill({ ...base, total: 200, servicePercent: 10 })).toEqual({
      ok: true, totalWithService: 220, service: 20, perDrinker: 55, perNonDrinker: null, leftover: 0,
    });
  });

  it('rounds up so the table never comes up short', () => {
    expect(splitBill({ ...base, people: 3 })).toMatchObject({ perDrinker: 33.34, leftover: 0.02 });
  });

  it('charges drinks only to who drank, service included', () => {
    // Comida 200/4 = 50; bebida 100/2 = 50; mais 10%.
    expect(splitBill({ total: 300, drinks: 100, servicePercent: 10, people: 4, drinkers: 2 })).toMatchObject({
      perDrinker: 110, perNonDrinker: 55, leftover: 0,
    });
  });

  it('has a single value when everybody drank', () => {
    expect(splitBill({ ...base, drinks: 40 })).toMatchObject({ perDrinker: 25, perNonDrinker: null });
  });

  it('always collects at least the total, with less than one cent extra per person', () => {
    for (let people = 1; people <= 30; people++) {
      for (const total of [0.01, 19.9, 123.45, 987.65]) {
        for (let drinkers = 1; drinkers <= people; drinkers++) {
          const result = splitBill({ total, drinks: total / 3, servicePercent: 12, people, drinkers });
          if (!result.ok) throw new Error(result.error);
          expect(result.leftover).toBeGreaterThanOrEqual(0);
          expect(result.leftover).toBeLessThan(people / 100 + 1e-9);
        }
      }
    }
  });

  it.each([
    [{ total: 0 }, 'total'],
    [{ total: NaN }, 'total'],
    [{ drinks: 101 }, 'drinks'],
    [{ servicePercent: -1 }, 'service'],
    [{ people: 0 }, 'people'],
    [{ people: 2.5 }, 'people'],
    [{ drinks: 10, drinkers: 5 }, 'drinkers'],
    [{ drinks: 10, drinkers: 0 }, 'drinkers'],
  ])('rejects %o', (change, error) => {
    expect(splitBill({ ...base, ...change })).toEqual({ ok: false, error });
  });
});
