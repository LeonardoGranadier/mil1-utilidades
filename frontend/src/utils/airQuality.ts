export type AirLevel = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'veryUnhealthy' | 'hazardous';
export type Pollutant = 'pm25' | 'pm10' | 'ozone' | 'nitrogenDioxide';

export interface AirQuality {
  /** Hora local da cidade, "2026-12-26T13:00". */
  time: string;
  /** Índice dos Estados Unidos (US AQI). */
  index: number;
  /** µg/m³ */
  pollutants: Record<Pollutant, number | null>;
  /** Pior hora de hoje (daqui em diante) e de amanhã. */
  worst: { date: string; time: string; index: number }[];
}

export const AIR_QUERY = new URLSearchParams({
  current: 'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide',
  hourly: 'us_aqi',
  forecast_days: '2',
  timezone: 'auto',
}).toString();

export function airLevel(index: number): AirLevel {
  if (index <= 50) return 'good';
  if (index <= 100) return 'moderate';
  if (index <= 150) return 'sensitive';
  if (index <= 200) return 'unhealthy';
  if (index <= 300) return 'veryUnhealthy';
  return 'hazardous';
}

export function parseAirQuality(raw: unknown): AirQuality {
  const { current, hourly } = (raw ?? {}) as {
    current?: Record<string, unknown>;
    hourly?: { time?: string[]; us_aqi?: unknown[] };
  };
  const optional = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
  const index = optional(current?.us_aqi);
  if (!current || typeof current.time !== 'string' || index === null || !Array.isArray(hourly?.time)) {
    throw new Error('Unexpected air quality format');
  }

  const now = current.time;
  const worst = new Map<string, AirQuality['worst'][number]>();
  hourly.time.forEach((time, position) => {
    const value = optional(hourly.us_aqi?.[position]);
    if (value === null || time < now) return;
    const date = time.slice(0, 10);
    const known = worst.get(date);
    if (!known || value > known.index) worst.set(date, { date, time, index: value });
  });
  return {
    time: now,
    index,
    pollutants: {
      pm25: optional(current.pm2_5),
      pm10: optional(current.pm10),
      ozone: optional(current.ozone),
      nitrogenDioxide: optional(current.nitrogen_dioxide),
    },
    worst: [...worst.values()],
  };
}
