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
      total: 3,
    });
  });

  it('includes capture groups', () => {
    const result = testRegex('(\\w+)@(\\w+)', '', 'contato@mil1');
    expect(result).toEqual({
      ok: true,
      matches: [{ match: 'contato@mil1', index: 0, groups: ['contato', 'mil1'] }],
      total: 1,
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

// ADR-090
describe('testRegex limits', () => {
  it('keeps only the first 1000 matches but counts all of them', () => {
    const result = testRegex('a', 'g', 'a'.repeat(5000)) as { ok: true; matches: unknown[]; total: number };
    expect(result.matches).toHaveLength(1000);
    expect(result.total).toBe(5000);
  });

  it('explains an invalid pattern in Portuguese', () => {
    expect(testRegex('(a', '', 'a')).toMatchObject({ ok: false, error: expect.stringMatching(/^Regex inválida: /) });
    expect(testRegex('a', 'x', 'a')).toMatchObject({ ok: false, error: expect.stringMatching(/^Regex inválida: /) });
  });
});
