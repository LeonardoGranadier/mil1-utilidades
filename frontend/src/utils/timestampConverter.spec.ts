import { dateToUnix, unixToDate } from './timestampConverter';

describe('unixToDate', () => {
  it('converts a Unix timestamp in seconds to an ISO date', () => {
    const result = unixToDate('1516239022', 'seconds');
    expect(result).toEqual({ ok: true, iso: '2018-01-18T01:30:22.000Z', local: expect.any(String) });
  });

  it('converts a Unix timestamp in milliseconds to an ISO date', () => {
    const result = unixToDate('1516239022000', 'milliseconds');
    expect(result).toEqual({ ok: true, iso: '2018-01-18T01:30:22.000Z', local: expect.any(String) });
  });

  it('rejects non-integer input', () => {
    expect(unixToDate('not-a-number', 'seconds').ok).toBe(false);
    expect(unixToDate('12.5', 'seconds').ok).toBe(false);
  });
});

describe('dateToUnix', () => {
  it('converts an ISO date string to Unix seconds/milliseconds', () => {
    expect(dateToUnix('2018-01-17T22:50:22.000Z')).toEqual({ ok: true, seconds: 1516229422, milliseconds: 1516229422000 });
  });

  it('rejects an invalid date', () => {
    expect(dateToUnix('not a date').ok).toBe(false);
  });
});
