export interface CloseApproaches {
  count: number | string;
  /** Sem resultados, a NASA não manda `fields` nem `data`. */
  fields?: string[];
  data?: (string | null)[][];
}

export interface Asteroid {
  id: string;
  name: string;
  /** Momento da maior aproximação, em UTC (ISO). */
  time: string;
  /** Margem de erro do horário, em minutos. */
  timeMargin: number;
  /** Quilômetros, do centro da Terra. */
  distance: number;
  minDistance: number;
  maxDistance: number;
  /** km/s */
  speed: number;
  /** Diâmetro em metros; iguais quando foi medido. `null`: sem dado. */
  size: { min: number; max: number } | null;
}

const KM_PER_AU = 149_597_870.7;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-Dec-26 04:50" */
export function parseTime(text: string | null): string {
  const match = /^(\d{4})-([A-Z][a-z]{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(text ?? '');
  const month = match ? MONTHS.indexOf(match[2]) : -1;
  if (!match || month < 0) throw new Error(`Unexpected time: ${text}`);
  return new Date(Date.UTC(Number(match[1]), month, Number(match[3]), Number(match[4]), Number(match[5]))).toISOString();
}

/** "00:05", "< 00:01" ou "2_04:30" (dias, horas e minutos), em minutos. */
export function parseMargin(text: string | null): number {
  const match = /^(?:<\s*)?(?:(\d+)_)?(\d{1,2}):(\d{2})$/.exec((text ?? '').trim());
  return match ? Number(match[1] ?? 0) * 1440 + Number(match[2]) * 60 + Number(match[3]) : 0;
}

/** Quase nenhum tem o tamanho medido. A estimativa vem do brilho (H), para
 * superfícies de clara (reflete 25%) a escura (5%). */
export function estimateSize(magnitude: number | null, measuredKm: number | null): Asteroid['size'] {
  if (measuredKm !== null) return { min: measuredKm * 1000, max: measuredKm * 1000 };
  if (magnitude === null) return null;
  const meters = (albedo: number) => (1329 / Math.sqrt(albedo)) * 10 ** (-magnitude / 5) * 1000;
  return { min: meters(0.25), max: meters(0.05) };
}

export function toAsteroids(raw: CloseApproaches): Asteroid[] {
  if (Number(raw.count) === 0) return [];
  const { fields, data } = raw;
  if (!fields || !data) throw new Error('Unexpected close approach format');

  return data.map((row) => {
    const text = (field: string) => row[fields.indexOf(field)] ?? null;
    const optional = (field: string) => {
      const value = text(field);
      return value === null || !Number.isFinite(Number(value)) ? null : Number(value);
    };
    const required = (field: string) => {
      const value = optional(field);
      if (value === null) throw new Error(`Missing ${field}`);
      return value;
    };
    const id = text('des');
    if (!id) throw new Error('Missing des');
    return {
      id,
      name: (text('fullname') ?? id).trim().replace(/^\((.*)\)$/, '$1'),
      time: parseTime(text('cd')),
      timeMargin: parseMargin(text('t_sigma_f')),
      distance: required('dist') * KM_PER_AU,
      minDistance: required('dist_min') * KM_PER_AU,
      maxDistance: required('dist_max') * KM_PER_AU,
      speed: required('v_rel'),
      size: estimateSize(optional('h'), optional('diameter')),
    };
  });
}
