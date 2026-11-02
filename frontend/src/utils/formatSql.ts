import { format, type SqlLanguage } from 'sql-formatter';

export type SqlDialect = 'auto' | 'sql' | 'postgresql' | 'mysql' | 'transactsql' | 'plsql' | 'sqlite' | 'bigquery';

export const SQL_DIALECT_LABELS: Record<SqlDialect, string> = {
  auto: 'Automático',
  sql: 'SQL padrão',
  postgresql: 'PostgreSQL',
  mysql: 'MySQL / MariaDB',
  transactsql: 'SQL Server (T-SQL)',
  plsql: 'Oracle (PL/SQL)',
  sqlite: 'SQLite',
  bigquery: 'BigQuery',
};

// Ordem do automático: o padrão primeiro, depois os bancos mais usados.
const AUTO_ORDER: SqlLanguage[] = ['sql', 'postgresql', 'mysql', 'transactsql', 'plsql', 'sqlite', 'bigquery'];

export type FormatSqlResult = { ok: true; output: string; dialect: Exclude<SqlDialect, 'auto'> } | { ok: false; error: string };

const stripWhitespace = (text: string) => text.replace(/\s+/g, '');

/** Formata (indenta) SQL. `sql-formatter` faz parsing de verdade e lança
 * um erro (uma mensagem gigante de gramática interna) para o que não
 * entende, trocado aqui por uma mensagem curta.
 *
 * Antes só o dialeto "sql" padrão era usado, e consultas válidas de
 * PostgreSQL (`::text`, `$1`), MySQL (crases) e SQL Server (`top`,
 * colchetes) davam "SQL inválido" (ADR-090). No automático, tenta os
 * dialetos em ordem e devolve qual leu a consulta.
 *
 * Trava: fora os espaços, a saída precisa ser igual à entrada. Um dialeto
 * que entenda um operador de outro banco como dois símbolos poderia
 * "formatar" mudando a consulta; nesse caso, passa para o próximo. */
export function formatSql(input: string, dialect: SqlDialect = 'auto'): FormatSqlResult {
  const candidates = dialect === 'auto' ? AUTO_ORDER : [dialect];
  for (const language of candidates) {
    try {
      const output = format(input, { language });
      if (stripWhitespace(output) === stripWhitespace(input)) {
        return { ok: true, output, dialect: language as Exclude<SqlDialect, 'auto'> };
      }
    } catch {
      // Tenta o próximo dialeto.
    }
  }
  return {
    ok: false,
    error:
      dialect === 'auto'
        ? 'SQL inválido — não foi possível formatar. Se a consulta usa recursos de um banco específico, escolha o dialeto.'
        : `SQL inválido para ${SQL_DIALECT_LABELS[dialect]} — não foi possível formatar.`,
  };
}
