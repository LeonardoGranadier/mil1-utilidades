import { dateToUnix, unixToDate } from './timestampConverter';

describe('unixToDate', () => {
  it('converts a Unix timestamp in seconds to an ISO date', () => {
    const result = unixToDate('1516239022', 'seconds');
    expect(result).toEqual({ ok: true, iso: '2018-01-18T01:30:22.000Z', local: expect.any(String), likelyMilliseconds: false });
  });

  it('converts a Unix timestamp in milliseconds to an ISO date', () => {
    const result = unixToDate('1516239022000', 'milliseconds');
    expect(result).toEqual({ ok: true, iso: '2018-01-18T01:30:22.000Z', local: expect.any(String), likelyMilliseconds: false });
  });

  it('rejects non-integer input', () => {
    expect(unixToDate('not-a-number', 'seconds').ok).toBe(false);
    expect(unixToDate('12.5', 'seconds').ok).toBe(false);
  });
});

describe('dateToUnix', () => {
  it('converts an ISO date string to Unix seconds/milliseconds', () => {
    expect(dateToUnix('2018-01-17T22:50:22.000Z')).toMatchObject({ ok: true, seconds: 1516229422, milliseconds: 1516229422000 });
  });

  it('rejects an invalid date', () => {
    expect(dateToUnix('not a date').ok).toBe(false);
  });
});

// ADR-089: `new Date(texto)` lia "01/02/2024" no formato americano (2 de
// janeiro) e recusava "13/02/2024". Agora a leitura é explícita: ISO ou
// dd/mm/aaaa, e sem fuso vale o horário do aparelho (também em "2024-01-01",
// que o `Date` lia como meia-noite UTC).
describe('dateToUnix formats', () => {
  const local = (...parts: [number, number, number, number?, number?, number?]) => {
    const [y, m, d, h = 0, min = 0, s = 0] = parts;
    return new Date(y, m - 1, d, h, min, s).getTime();
  };

  it.each([
    ['01/02/2024', local(2024, 2, 1)],
    ['13/02/2024', local(2024, 2, 13)],
    ['1/2/2024', local(2024, 2, 1)],
    ['01/02/2024 14:30', local(2024, 2, 1, 14, 30)],
    ['01/02/2024 14:30:15', local(2024, 2, 1, 14, 30, 15)],
    ['01/02/2024, 14:30:15', local(2024, 2, 1, 14, 30, 15)],
    ['2024-01-01', local(2024, 1, 1)],
    ['2024-01-01T12:00', local(2024, 1, 1, 12)],
    ['2024-01-01 12:00:30', local(2024, 1, 1, 12, 0, 30)],
  ])('reads %s as local time', (input, expected) => {
    expect(dateToUnix(input)).toMatchObject({ ok: true, milliseconds: expected, seconds: Math.floor(expected / 1000) });
  });

  it.each([
    ['2024-01-01T12:00:00Z', Date.UTC(2024, 0, 1, 12)],
    ['2024-01-01T12:00:00.250Z', Date.UTC(2024, 0, 1, 12, 0, 0, 250)],
    ['2024-01-01T12:00:00-03:00', Date.UTC(2024, 0, 1, 15)],
    ['2024-01-01T12:00+0530', Date.UTC(2024, 0, 1, 6, 30)],
  ])('respects the zone in %s', (input, expected) => {
    expect(dateToUnix(input)).toMatchObject({ ok: true, milliseconds: expected });
  });

  it.each(['31/02/2024', '29/02/2023', '01/13/2024', '2024-02-30', '01/02/2024 25:00', 'Jan 2 2024', '2024/01/02', '01-02-2024'])(
    'refuses %s',
    (input) => {
      expect(dateToUnix(input)).toMatchObject({ ok: false });
    },
  );

  it('echoes the date it read, so the user can check it', () => {
    expect(dateToUnix('01/02/2024 14:30')).toMatchObject({ ok: true, read: '01/02/2024, 14:30:00' });
  });
});

describe('unixToDate unit hint', () => {
  it('warns when a millisecond timestamp is read as seconds', () => {
    expect(unixToDate('1700000000000', 'seconds')).toMatchObject({ ok: true, likelyMilliseconds: true });
  });

  it('does not warn for an ordinary timestamp in seconds', () => {
    expect(unixToDate('1700000000', 'seconds')).toMatchObject({ ok: true, likelyMilliseconds: false });
  });
});
