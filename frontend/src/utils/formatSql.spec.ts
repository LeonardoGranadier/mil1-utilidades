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
    expect(result).toMatchObject({ ok: false });
  });
});

// ADR-090: só o dialeto "sql" padrão era usado, e consultas válidas de
// PostgreSQL, MySQL e SQL Server davam "SQL inválido".
describe('formatSql dialects', () => {
  it.each([
    ["select id::text, data->>'nome' from t where x ilike $1", 'postgresql'],
    ['select `nome` from `tabela` where @v := 1 limit 10', 'mysql'],
    ['select top 10 [nome] from [dbo].[t]', 'transactsql'],
    ["select a from t where b = 'x'", 'sql'],
  ])('reads %s automatically (as %s)', (input, dialect) => {
    expect(formatSql(input)).toMatchObject({ ok: true, dialect });
  });

  it('uses the chosen dialect', () => {
    expect(formatSql("select a::text from t", 'postgresql')).toMatchObject({ ok: true, dialect: 'postgresql' });
    expect(formatSql("select a::text from t", 'mysql')).toMatchObject({ ok: false });
  });

  it('only changes whitespace, never the query itself', () => {
    const input = "SELECT a.\"Nome\", 'texto  com   espaços' AS x, b->>'k' FROM t a JOIN u b ON a.id=b.id -- nota\nWHERE x<>1";
    const result = formatSql(input) as { ok: true; output: string };
    const strip = (text: string) => text.replace(/\s+/g, '');
    expect(strip(result.output)).toBe(strip(input));
    expect(result.output).toContain("'texto  com   espaços'");
  });

  it('suggests choosing the dialect when nothing reads it', () => {
    expect(formatSql('select * from (((')).toEqual({
      ok: false,
      error: 'SQL inválido — não foi possível formatar. Se a consulta usa recursos de um banco específico, escolha o dialeto.',
    });
  });
});
