import { skyOf, type Sky } from './weather';

export interface PastDay {
  min: number;
  max: number;
  /** mm */
  rain: number | null;
  /** km/h, o vento mais forte do dia. */
  wind: number | null;
  sky: Sky | null;
}

/** Médias de um mês do ano. */
export interface ClimateMonth {
  max: number;
  min: number;
  /** mm no mês */
  rain: number;
  /** Dias com 1 mm ou mais. */
  rainyDays: number;
}

/** O histórico do Open-Meteo (ERA5) começa aqui. */
export const FIRST_PAST_DAY = '1940-01-01';
export const CLIMATE_YEARS = 10;
const RAINY_DAY_MM = 1;

export const PAST_DAY_FIELDS = 'temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code';
export const CLIMATE_FIELDS = 'temperature_2m_max,temperature_2m_min,precipitation_sum';

type Daily = Record<string, unknown[] | undefined>;

function dailyOf(raw: unknown): Daily {
  const daily = (raw as { daily?: Daily } | null)?.daily;
  if (!Array.isArray(daily?.time)) throw new Error('Unexpected climate response');
  return daily;
}

const optional = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

/** `null` quando ainda não há dados desse dia. */
export function parsePastDay(raw: unknown): PastDay | null {
  const daily = dailyOf(raw);
  const read = (field: string) => optional(daily[field]?.[0]);
  const min = read('temperature_2m_min');
  const max = read('temperature_2m_max');
  if (min === null || max === null) return null;
  return { min, max, rain: read('precipitation_sum'), wind: read('wind_speed_10m_max'), sky: skyOf(daily.weather_code?.[0]) };
}

/** Os últimos anos completos: [primeiro, último]. */
export function climatePeriod(now = new Date()): [number, number] {
  const last = now.getFullYear() - 1;
  return [last - CLIMATE_YEARS + 1, last];
}

/** Junta os dias de todos os anos em 12 meses, de janeiro a dezembro. */
export function parseClimate(raw: unknown): ClimateMonth[] {
  const daily = dailyOf(raw);
  const months = Array.from({ length: 12 }, () => ({ max: [] as number[], min: [] as number[], rain: [] as number[], days: 0, years: new Set<string>() }));
  daily.time!.forEach((date, index) => {
    const [year, month] = String(date).split('-');
    const bucket = months[Number(month) - 1];
    if (!bucket) throw new Error('Unexpected climate date');
    bucket.days += 1;
    bucket.years.add(year);
    const add = (list: number[], value: number | null) => value !== null && list.push(value);
    add(bucket.max, optional(daily.temperature_2m_max?.[index]));
    add(bucket.min, optional(daily.temperature_2m_min?.[index]));
    add(bucket.rain, optional(daily.precipitation_sum?.[index]));
  });
  return months.map(({ max, min, rain, days, years }) => {
    if (max.length === 0 || min.length === 0 || rain.length === 0) throw new Error('Climate month without data');
    const mean = (list: number[]) => list.reduce((total, value) => total + value, 0) / list.length;
    // Pela média diária, e não pela soma, para um dia sem dado não virar dia seco.
    const length = days / years.size;
    return {
      max: mean(max),
      min: mean(min),
      rain: mean(rain) * length,
      rainyDays: (rain.filter((value) => value >= RAINY_DAY_MM).length / rain.length) * length,
    };
  });
}
