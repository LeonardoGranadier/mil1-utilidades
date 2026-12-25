export type SeasonId = 'natal' | 'ano-novo';

export interface Season {
  id: SeasonId;
  /** Ano que a saudação celebra: em dezembro, o ano novo é o seguinte. */
  year: number;
}

/** Tema de fim de ano (ADR-100), pela data do aparelho de quem visita e
 * repetido todo ano: Natal de 1º a 25/12, ano novo de 26/12 a 1º/01. No resto
 * do ano devolve null e o site fica com o tema de sempre. */
export function getSeason(date: Date = new Date()): Season | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  if (month === 12) return day <= 25 ? { id: 'natal', year } : { id: 'ano-novo', year: year + 1 };
  if (month === 1 && day === 1) return { id: 'ano-novo', year };
  return null;
}

/** `?tema=natal` ou `?tema=ano-novo` mostra um tema fora da data dele, para
 * conferir o visual antes. Qualquer outro valor é ignorado. */
export function currentSeason(search: string = window.location.search, date: Date = new Date()): Season | null {
  const preview = new URLSearchParams(search).get('tema');
  if (preview === 'natal') return { id: 'natal', year: date.getFullYear() };
  if (preview === 'ano-novo') return getSeason(date)?.id === 'ano-novo' ? getSeason(date) : { id: 'ano-novo', year: date.getFullYear() + 1 };
  return getSeason(date);
}
