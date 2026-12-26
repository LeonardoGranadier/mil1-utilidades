import type { Figure } from './countryFigures';

/** Códigos na API de pesquisas do IBGE (ADR-108). */
export const INDICATORS = {
  gdpPerCapita: 47001,
  /** Em salários mínimos. */
  wage: 143558,
  /** Ideb da rede pública, de 0 a 10. */
  idebEarly: 78187,
  idebLate: 78192,
  /** % das crianças de 6 a 14 anos na escola. */
  schooling: 60045,
  /** % dos domicílios. */
  sewage: 60030,
  trees: 60029,
  /** Óbitos por mil nascidos vivos. */
  infantMortality: 30279,
} as const;

/** Nome de quem nasce na cidade: é texto, não número. */
const DEMONYM = 60409;

export type IndicatorName = keyof typeof INDICATORS;

export interface CityIndicators {
  figures: Partial<Record<IndicatorName, Figure>>;
  demonym: string;
}

interface RawIndicator {
  id: number;
  res: { res: Record<string, string | null> }[];
}

export const INDICATOR_IDS = [...Object.values(INDICATORS), DEMONYM];

export function parseIndicators(raw: unknown): CityIndicators {
  if (!Array.isArray(raw)) throw new Error('Unexpected IBGE format');
  const latest = (id: number): [year: string, value: string] | undefined => {
    const series = (raw as RawIndicator[]).find((item) => item.id === id)?.res?.[0]?.res ?? {};
    // "-", "..." e afins são ausência de dado; vale o último ano com valor.
    return Object.entries(series)
      .filter((entry): entry is [string, string] => /[\p{L}\d]/u.test(entry[1] ?? ''))
      .sort(([a], [b]) => a.localeCompare(b))
      .at(-1);
  };

  const figures: CityIndicators['figures'] = {};
  for (const name of Object.keys(INDICATORS) as IndicatorName[]) {
    const entry = latest(INDICATORS[name]);
    if (entry && Number.isFinite(Number(entry[1]))) figures[name] = { year: entry[0], value: Number(entry[1]) };
  }
  return { figures, demonym: latest(DEMONYM)?.[1] ?? '' };
}

export interface CityOutline {
  path: string;
  viewBox: string;
}

type Ring = [number, number][];

/** Projeta o contorno em uma moldura de 100 unidades no lado maior. */
export function parseOutline(raw: unknown): CityOutline {
  const geometry = (raw as { features?: { geometry?: { type: string; coordinates: Ring[] | Ring[][] } }[] } | null)?.features?.[0]
    ?.geometry;
  const rings = (geometry?.type === 'Polygon'
    ? geometry.coordinates
    : geometry?.type === 'MultiPolygon'
      ? (geometry.coordinates as Ring[][]).flat()
      : []) as Ring[];
  const points = rings.flat();
  if (points.length === 0) throw new Error('City without outline');

  const minLon = Math.min(...points.map(([lon]) => lon));
  const maxLon = Math.max(...points.map(([lon]) => lon));
  const minLat = Math.min(...points.map(([, lat]) => lat));
  const maxLat = Math.max(...points.map(([, lat]) => lat));
  // Um grau de longitude encolhe longe do Equador; sem isso, a cidade estica.
  const squeeze = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const width = (maxLon - minLon) * squeeze;
  const height = maxLat - minLat;
  const scale = 100 / Math.max(width, height);
  const path = rings
    .map(
      (ring) =>
        `M${ring
          .map(([lon, lat]) => `${((lon - minLon) * squeeze * scale).toFixed(1)} ${((maxLat - lat) * scale).toFixed(1)}`)
          .join('L')}Z`,
    )
    .join('');
  return { path, viewBox: `-2 -2 ${(width * scale + 4).toFixed(1)} ${(height * scale + 4).toFixed(1)}` };
}
