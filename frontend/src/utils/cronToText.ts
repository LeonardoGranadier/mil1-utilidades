import { toString as cronToStringBase } from 'cronstrue';
import 'cronstrue/locales/pt_BR.js';

export type CronToTextResult = { ok: true; text: string } | { ok: false; error: string };

/** `cronstrue` lança uma string simples (não uma instância de `Error`) tipo
 * "Error: Expression has only 2 parts. At least 5 parts are required." —
 * confirmado testando antes de escrever este código, não assumido pelos
 * tipos (`throwExceptionOnParseError` só documenta que lança, não o quê).
 * Removido o prefixo "Error: " pra não duplicar a palavra na UI. */
export function cronToText(expression: string): CronToTextResult {
  try {
    const text = cronToStringBase(expression.trim(), { locale: 'pt_BR', throwExceptionOnParseError: true });
    return { ok: true, text };
  } catch (error) {
    const message = typeof error === 'string' ? error.replace(/^Error:\s*/, '') : 'Expressão cron inválida.';
    return { ok: false, error: message };
  }
}
