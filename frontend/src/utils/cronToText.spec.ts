import { cronToText } from './cronToText';

describe('cronToText', () => {
  it('describes a simple interval expression in Portuguese', () => {
    expect(cronToText('*/15 * * * *')).toEqual({ ok: true, text: 'A cada 15 minutos' });
  });

  it('describes a weekday-range expression in Portuguese', () => {
    expect(cronToText('0 9 * * 1-5')).toEqual({ ok: true, text: 'Às 09:00, de segunda-feira a sexta-feira' });
  });

  it('describes a specific day-of-month/month expression in Portuguese', () => {
    expect(cronToText('0 0 1 1 *')).toEqual({ ok: true, text: 'Às 00:00, no dia 1 do mês, somente em janeiro' });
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
