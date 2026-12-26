import { COUNTRIES } from '../features/geography/countries';

export interface Earthquake {
  id: string;
  magnitude: number;
  /** Como o USGS escreve, em inglês. */
  place: string;
  /** Milissegundos. */
  time: number;
  latitude: number;
  longitude: number;
  depth: number | null;
  url: string;
}

interface RawFeature {
  id: string;
  properties: { mag: number | null; place: string | null; time: number; url: string; type: string };
  geometry: { coordinates: [number, number, number | null] } | null;
}

/** Do mais recente para o mais antigo. Explosões e outros eventos que o USGS
 * também registra ficam de fora. */
export function parseEarthquakes(raw: unknown): Earthquake[] {
  const features = (raw as { features?: RawFeature[] } | null)?.features;
  if (!Array.isArray(features)) throw new Error('Unexpected USGS format');
  return features
    .filter(({ properties, geometry }) => properties.type === 'earthquake' && typeof properties.mag === 'number' && geometry)
    .map(({ id, properties, geometry }) => ({
      id,
      magnitude: properties.mag!,
      place: properties.place ?? '',
      time: properties.time,
      longitude: geometry!.coordinates[0],
      latitude: geometry!.coordinates[1],
      depth: geometry!.coordinates[2] ?? null,
      // Vai para um href: só aceita o próprio USGS.
      url: properties.url.startsWith('https://earthquake.usgs.gov/') ? properties.url : 'https://earthquake.usgs.gov/',
    }))
    .sort((a, b) => b.time - a.time);
}

const COMPASS_PT: Record<string, string> = { E: 'L', W: 'O', SW: 'SO', NW: 'NO', SSW: 'SSO', NNW: 'NNO', WSW: 'OSO', WNW: 'ONO' };

/** "199 km N of Palu, Indonesia" → "199 km a N de Palu, Indonésia". Nomes
 * que não reconhece ("Mid-Indian Ridge") ficam em inglês. */
export function translatePlace(place: string): string {
  const match = /^(\d+) km ([NSEW]{1,3}) of (.+)$/.exec(place);
  const spot = (match ? match[3] : place).replace(/([^,]+)$/, (last) => {
    const country = COUNTRIES.find(({ name }) => name.en === last.trim());
    return country ? last.replace(last.trim(), country.name.pt) : last;
  });
  return match ? `${match[1]} km a ${COMPASS_PT[match[2]] ?? match[2]} de ${spot}` : spot;
}
