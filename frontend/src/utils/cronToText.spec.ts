import { cronToText } from './cronToText';

describe('cronToText', () => {
  it('describes a simple interval expression in Portuguese', () => {
    expect(cronToText('*/15 * * * *')).toEqual({ ok: true, text: 'A cada 15 minutos', warnings: [] });
  });

  it('describes a weekday-range expression in Portuguese', () => {
    expect(cronToText('0 9 * * 1-5')).toEqual({ ok: true, text: 'Às 09:00, de segunda-feira a sexta-feira', warnings: [] });
  });

  it('describes a specific day-of-month/month expression in Portuguese', () => {
    expect(cronToText('0 0 1 1 *')).toEqual({ ok: true, text: 'Às 00:00, no dia 1 do mês, somente em janeiro', warnings: [] });
  });

  it('returns a friendly error, without the "Error:" prefix, for too few fields', () => {
    const result = cronToText('* * * *');
    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).not.toMatch(/^Error:/);
    expect((result as { ok: false; error: string }).error).toContain('5 parts');
  });

  it('returns a friendly error for an out-of-range field', () => {
    const result = cronToText('99 99 * * *');
    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).not.toMatch(/^Error:/);
  });
});

// ADR-090: duas armadilhas clássicas passavam sem aviso.
describe('cronToText warnings', () => {
  const BOTH = 'Com dia do mês e dia da semana preenchidos, o cron padrão roda quando qualquer um dos dois bate (todo dia do mês indicado e também todo dia da semana indicado), não só quando os dois coincidem.';
  const NEVER = 'Essa data não existe no calendário: o agendamento nunca vai rodar.';
  const LEAP = 'Só existe em anos bissextos: o agendamento roda uma vez a cada 4 anos.';

  it.each([
    ['0 0 13 * 5', [BOTH]],
    ['0 0 1,15 * MON', [BOTH]],
    ['0 0 31 2 *', [NEVER]],
    ['0 0 30,31 2 *', [NEVER]],
    ['0 0 31 4,6,9,11 *', [NEVER]],
    ['0 0 31 APR,JUN *', [NEVER]],
    ['0 0 29 2 *', [LEAP]],
    ['0 0 0 31 2 ? *', [NEVER]],
    ['0 0 31 1-12 *', []],
    ['0 0 31 * *', []],
    ['0 0 30 1,2 *', []],
    ['0 0 * * 5', []],
    ['0 0 13 * *', []],
    ['0 0 13 * ?', []],
    ['*/5 * * * *', []],
    ['@daily', []],
  ])('%s', (expression, warnings) => {
    expect(cronToText(expression)).toMatchObject({ ok: true, warnings });
  });

  it('explains an invalid expression in Portuguese', () => {
    expect(cronToText('60 * * * *')).toMatchObject({ ok: false, error: expect.stringMatching(/^Expressão cron inválida: /) });
  });
});
