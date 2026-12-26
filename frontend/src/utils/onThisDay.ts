export type DayEventType = 'events' | 'births' | 'deaths' | 'holidays';

export interface DayEvent {
  text: string;
  /** Negativo antes de Cristo; `null` em datas comemorativas. */
  year: number | null;
  url: string | null;
  thumbnail: string | null;
}

interface RawEvent {
  text?: unknown;
  year?: unknown;
  pages?: { titles?: { canonical?: unknown }; thumbnail?: { source?: unknown } }[];
}

/** Do mais recente para o mais antigo. */
export function parseOnThisDay(raw: unknown, language: 'pt' | 'en', type: DayEventType): DayEvent[] {
  const events = (raw as Record<string, unknown> | null)?.[type];
  if (!Array.isArray(events)) throw new Error('Unexpected Wikipedia answer');
  return (events as RawEvent[])
    .filter((event) => typeof event.text === 'string' && event.text.trim() !== '')
    .map((event) => {
      const page = event.pages?.[0];
      const title = page?.titles?.canonical;
      const thumbnail = String(page?.thumbnail?.source ?? '');
      return {
        text: event.text as string,
        year: typeof event.year === 'number' ? event.year : null,
        // Montado aqui, para o link nunca sair da Wikipédia.
        url: typeof title === 'string' ? `https://${language}.wikipedia.org/wiki/${encodeURIComponent(title)}` : null,
        // Só o Commons: a Wikipédia em inglês também guarda imagens não livres.
        thumbnail: /^https:\/\/[a-z]+\.wikimedia\.org\/wikipedia\/commons\//.test(thumbnail) ? thumbnail : null,
      };
    })
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}

/** Dias do mês (1 a 12), com 29 em fevereiro. */
export function daysInMonth(month: number): number {
  return new Date(2024, month, 0).getDate();
}
