import { toString as cronToStringBase } from 'cronstrue';
import 'cronstrue/locales/pt_BR.js';
import type { Language } from './i18n';

export type CronToTextResult = { ok: true; text: string; warnings: string[] } | { ok: false; error: string };

const BOTH_DAY_FIELDS =
  'Com dia do mês e dia da semana preenchidos, o cron padrão roda quando qualquer um dos dois bate (todo dia do mês indicado e também todo dia da semana indicado), não só quando os dois coincidem.';
const NEVER_RUNS = 'Essa data não existe no calendário: o agendamento nunca vai rodar.';
const LEAP_ONLY = 'Só existe em anos bissextos: o agendamento roda uma vez a cada 4 anos.';

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
// Fevereiro com 29: o dia 29/02 existe, só que não todo ano.
const MAX_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Lista de números de um campo simples ("1,15", "4-6", "APR,JUN"), ou
 * `null` se o campo tiver passo, curinga ou outro recurso (`*`, `/`, `L`,
 * `W`, `#`): aí não dá para concluir nada com segurança. */
function plainValues(field: string, names: string[] = []): number[] | null {
  const values: number[] = [];
  for (const part of field.toUpperCase().split(',')) {
    const toNumber = (text: string) => (names.includes(text) ? names.indexOf(text) + 1 : /^\d+$/.test(text) ? Number(text) : NaN);
    const [start, end] = part.split('-').map(toNumber);
    if (Number.isNaN(start) || (part.includes('-') && Number.isNaN(end))) return null;
    for (let value = start; value <= (end ?? start); value++) values.push(value);
  }
  return values;
}

/** Avisos sobre armadilhas que a descrição sozinha não deixa claras
 * (ADR-090): dia do mês junto com dia da semana (no cron padrão é "ou", e
 * muita gente lê "0 0 13 * 5" como sexta-feira 13) e datas que não
 * existem (31/02) ou só existem em ano bissexto (29/02). */
function cronWarnings(expression: string): string[] {
  const fields = expression.split(/\s+/);
  if (fields.length < 5 || fields[0].startsWith('@')) return [];
  // 5 campos: minuto primeiro; 6 ou 7: segundo primeiro (como no cronstrue).
  const offset = fields.length === 5 ? 0 : 1;
  const [dayOfMonth, month, dayOfWeek] = [fields[2 + offset], fields[3 + offset], fields[4 + offset]];
  const warnings: string[] = [];

  const isSet = (field: string) => field !== '*' && field !== '?';
  // Campo que começa com `*` (como `*/2`) não entra na regra do "ou": o cron
  // exige os dois (ADR-127).
  if (!dayOfMonth.startsWith('*') && !dayOfWeek.startsWith('*') && isSet(dayOfMonth) && isSet(dayOfWeek)) warnings.push(BOTH_DAY_FIELDS);

  const days = plainValues(dayOfMonth);
  const months = month === '*' ? MONTH_NAMES.map((_, index) => index + 1) : plainValues(month, MONTH_NAMES);
  if (days && months && !isSet(dayOfWeek)) {
    const valid = days.flatMap((day) => months.filter((m) => m >= 1 && m <= 12 && day <= MAX_DAYS[m - 1]).map((m) => [day, m]));
    if (valid.length === 0) warnings.push(NEVER_RUNS);
    else if (valid.every(([day, m]) => day === 29 && m === 2)) warnings.push(LEAP_ONLY);
  }
  return warnings;
}

/** `cronstrue` lança uma string simples (não uma instância de `Error`) tipo
 * "Error: Expression has only 2 parts. At least 5 parts are required." —
 * confirmado testando antes de escrever este código, não assumido pelos
 * tipos (`throwExceptionOnParseError` só documenta que lança, não o quê).
 * O prefixo "Error: " vira "Expressão cron inválida:"; o detalhe da
 * biblioteca continua em inglês. */
export function cronToText(expression: string, language: Language = 'pt'): CronToTextResult {
  const trimmed = expression.trim();
  try {
    const text = cronToStringBase(trimmed, { locale: language === 'en' ? 'en' : 'pt_BR', throwExceptionOnParseError: true });
    return { ok: true, text, warnings: cronWarnings(trimmed) };
  } catch (error) {
    const detail = typeof error === 'string' ? error.replace(/^Error:\s*/, '') : 'formato não reconhecido.';
    return { ok: false, error: `Expressão cron inválida: ${detail}` };
  }
}
