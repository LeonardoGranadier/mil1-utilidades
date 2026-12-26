// Leitura da busca por proximidade da Wikipédia (ADR-107).

export interface NearbyArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  thumbnail: string | null;
  /** Metros, em linha reta. */
  distance: number;
}

interface Point {
  latitude: number;
  longitude: number;
}

interface RawPage {
  pageid: number;
  title: string;
  description?: string;
  coordinates?: { lat: number; lon: number }[];
  thumbnail?: { source?: string };
}

export function distanceBetween(a: Point, b: Point): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

/** Do mais perto para o mais longe. */
export function parseNearby(raw: unknown, language: 'pt' | 'en', from: Point): NearbyArticle[] {
  const answer = raw as { error?: unknown; query?: { pages?: RawPage[] } } | null;
  if (!answer || typeof answer !== 'object' || answer.error) throw new Error('Unexpected Wikipedia answer');
  // Sem nenhum artigo por perto, a resposta vem sem `query`.
  return (answer.query?.pages ?? [])
    .filter((page) => page.coordinates?.[0])
    .map((page) => {
      const { lat, lon } = page.coordinates![0];
      const thumbnail = page.thumbnail?.source ?? '';
      return {
        id: page.pageid,
        title: page.title,
        description: page.description ?? '',
        // Montado aqui, para o link nunca sair da Wikipédia.
        url: `https://${language}.wikipedia.org/?curid=${page.pageid}`,
        thumbnail: /^https:\/\/[a-z]+\.wikimedia\.org\//.test(thumbnail) ? thumbnail : null,
        distance: distanceBetween(from, { latitude: lat, longitude: lon }),
      };
    })
    .sort((a, b) => a.distance - b.distance);
}
