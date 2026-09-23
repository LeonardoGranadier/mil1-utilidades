const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Tempo relativo em português, curto o bastante pra caber numa lista de
 * histórico ("agora", "há 5 min", "há 3h", "ontem", "há 5 dias") — não usa
 * `Intl.RelativeTimeFormat` porque o formato dele ("há 5 minutos") é mais
 * verboso do que cabe bem numa linha de lista compacta. `now` é injetável
 * pra teste determinístico (padrão: `Date.now()`). */
export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diff = now - timestamp;

  if (diff < MINUTE) return 'agora';
  if (diff < HOUR) return `há ${Math.floor(diff / MINUTE)} min`;
  if (diff < DAY) return `há ${Math.floor(diff / HOUR)}h`;
  if (diff < 2 * DAY) return 'ontem';
  return `há ${Math.floor(diff / DAY)} dias`;
}
