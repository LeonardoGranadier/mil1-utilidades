import { countBusinessDays } from './businessDays';

describe('countBusinessDays', () => {
  it('counts a full week (Mon-Sun) as 5 business days and 2 weekend days', () => {
    // 2024-01-01 é segunda-feira; 2024-01-07 é domingo.
    expect(countBusinessDays('2024-01-01', '2024-01-07')).toEqual({ ok: true, businessDays: 5, weekendDays: 2 });
  });

  it('counts a single weekday as 1 business day', () => {
    expect(countBusinessDays('2024-01-01', '2024-01-01')).toEqual({ ok: true, businessDays: 1, weekendDays: 0 });
  });

  it('counts a single weekend day as 0 business days', () => {
    // 2024-01-06 é sábado.
    expect(countBusinessDays('2024-01-06', '2024-01-06')).toEqual({ ok: true, businessDays: 0, weekendDays: 1 });
  });

  it('accepts dates in reverse order', () => {
    expect(countBusinessDays('2024-01-07', '2024-01-01')).toEqual({ ok: true, businessDays: 5, weekendDays: 2 });
  });

  it('rejects invalid dates', () => {
    expect(countBusinessDays('invalid', '2024-01-01').ok).toBe(false);
  });
});
