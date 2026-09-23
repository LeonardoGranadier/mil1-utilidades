import { convertUnit } from './unitConverter';

describe('convertUnit', () => {
  it('converts length', () => {
    expect(convertUnit(1, 'length', 'km', 'm')).toEqual({ ok: true, value: 1000 });
    const inches = convertUnit(1, 'length', 'm', 'in');
    expect(inches.ok).toBe(true);
    expect((inches as { ok: true; value: number }).value).toBeCloseTo(39.3701, 3);
  });

  it('converts weight', () => {
    expect(convertUnit(1, 'weight', 'kg', 'g')).toEqual({ ok: true, value: 1000 });
    const pounds = convertUnit(1, 'weight', 'kg', 'lb');
    expect(pounds.ok).toBe(true);
    expect((pounds as { ok: true; value: number }).value).toBeCloseTo(2.20462, 4);
  });

  it('converts volume', () => {
    expect(convertUnit(1, 'volume', 'l', 'ml')).toEqual({ ok: true, value: 1000 });
  });

  it('converts temperature', () => {
    expect(convertUnit(0, 'temperature', 'C', 'F')).toEqual({ ok: true, value: 32 });
    expect(convertUnit(100, 'temperature', 'C', 'F')).toEqual({ ok: true, value: 212 });
    expect(convertUnit(0, 'temperature', 'C', 'K')).toEqual({ ok: true, value: 273.15 });
    const back = convertUnit(98.6, 'temperature', 'F', 'C');
    expect(back.ok).toBe(true);
    expect((back as { ok: true; value: number }).value).toBeCloseTo(37, 1);
  });

  it('returns the same value converting a unit to itself', () => {
    expect(convertUnit(42, 'length', 'm', 'm')).toEqual({ ok: true, value: 42 });
  });

  it('rejects a unit that does not belong to the category', () => {
    expect(convertUnit(1, 'length', 'kg', 'm').ok).toBe(false);
  });
});
