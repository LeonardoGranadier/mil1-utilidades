/** Lê um instante digitado em segundos ("90", "1,5", "1.5") ou em relógio
 * ("1:30", "00:01:30.5"). Devolve segundos, ou `null` se não for um tempo. */
export function parseMediaTime(text: string): number | null {
  const match = /^(?:(?:(\d{1,3}):)?(\d{1,2}):)?(\d{1,6}(?:[.,]\d{1,6})?)$/.exec(text.trim());
  if (!match) return null;
  const [, hours, minutes, rest] = match;
  const seconds = Number(rest.replace(',', '.'));
  // Em relógio, "1:75" é engano, não 2 minutos e 15.
  if (minutes !== undefined && (seconds >= 60 || (hours !== undefined && Number(minutes) >= 60))) return null;
  return Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + seconds;
}
