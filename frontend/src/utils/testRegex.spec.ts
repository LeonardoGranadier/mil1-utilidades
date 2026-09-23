import { testRegex } from './testRegex';

describe('testRegex', () => {
  it('finds all matches with their index', () => {
    const result = testRegex('\\d+', '', 'a1 b22 c333');
    expect(result).toEqual({
      ok: true,
      matches: [
        { match: '1', index: 1, groups: [] },
        { match: '22', index: 4, groups: [] },
        { match: '333', index: 8, groups: [] },
      ],
    });
  });

  it('includes capture groups', () => {
    const result = testRegex('(\\w+)@(\\w+)', '', 'contato@mil1');
    expect(result).toEqual({
      ok: true,
      matches: [{ match: 'contato@mil1', index: 0, groups: ['contato', 'mil1'] }],
    });
  });

  it('is case-insensitive when the "i" flag is set', () => {
    const result = testRegex('mil1', 'i', 'MIL1 utilidades');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; matches: unknown[] }).matches).toHaveLength(1);
  });

  it('returns an error for an invalid pattern', () => {
    expect(testRegex('(unclosed', '', 'text').ok).toBe(false);
  });

  it('returns an error for an empty pattern', () => {
    expect(testRegex('', '', 'text').ok).toBe(false);
  });
});
