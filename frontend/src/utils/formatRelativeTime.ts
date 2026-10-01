import type { Language } from './i18n';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Tempo relativo curto o bastante pra caber numa lista de histórico
 * ("agora"/"now", "há 5 min"/"5 min ago", "há 3h"/"3h ago", "ontem"/
 * "yesterday", "há 5 dias"/"5 days ago") — não usa `Intl.RelativeTimeFormat`
 * porque o formato dele ("há 5 minutos") é mais verboso do que cabe bem
 * numa linha de lista compacta. `now` é injetável pra teste determinístico
 * (padrão: `Date.now()`); `language` (ADR-067, chrome — não é conteúdo de
 * uma ferramenta específica, por isso mora aqui e não em `toolTranslations.ts`). */
export function formatRelativeTime(timestamp: number, now: number = Date.now(), language: Language = 'pt'): string {
  const diff = now - timestamp;

  if (language === 'en') {
    if (diff < MINUTE) return 'now';
    if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`;
    if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
    if (diff < 2 * DAY) return 'yesterday';
    return `${Math.floor(diff / DAY)} days ago`;
  }

  if (diff < MINUTE) return 'agora';
  if (diff < HOUR) return `há ${Math.floor(diff / MINUTE)} min`;
  if (diff < DAY) return `há ${Math.floor(diff / HOUR)}h`;
  if (diff < 2 * DAY) return 'ontem';
  return `há ${Math.floor(diff / DAY)} dias`;
}
