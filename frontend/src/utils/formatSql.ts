import { format } from 'sql-formatter';

export type FormatSqlResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indenta) SQL — diferente dos outros formatadores desta leva,
 * `sql-formatter` faz parsing de verdade e lança um erro real (uma
 * mensagem gigante de gramática interna, nada amigável) pra SQL
 * sintaticamente inválido — capturado aqui e trocado por uma mensagem
 * curta e genérica. */
export function formatSql(input: string): FormatSqlResult {
  try {
    return { ok: true, output: format(input, { language: 'sql' }) };
  } catch {
    return { ok: false, error: 'SQL inválido — não foi possível formatar.' };
  }
}
