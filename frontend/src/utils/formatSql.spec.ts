import { formatSql } from './formatSql';

describe('formatSql', () => {
  it('formats a simple SELECT with each column/clause on its own line', () => {
    const result = formatSql('select a,b from t where x=1 and y=2');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; output: string }).output).toBe(
      'select\n  a,\n  b\nfrom\n  t\nwhere\n  x = 1\n  and y = 2',
    );
  });

  it('returns a short, friendly error for invalid SQL instead of the raw parser dump', () => {
    const result = formatSql('select * from (((');
    expect(result).toEqual({ ok: false, error: 'SQL inválido — não foi possível formatar.' });
  });
});
