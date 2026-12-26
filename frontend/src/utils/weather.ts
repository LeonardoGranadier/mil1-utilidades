export type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface Forecast {
  now: {
    /** Hora local da cidade, "2026-12-26T12:45". */
    time: string;
    temperature: number;
    feelsLike: number | null;
    humidity: number | null;
    wind: number | null;
    sky: Sky | null;
    isDay: boolean;
  };
  hours: { time: string; temperature: number; rainChance: number | null; sky: Sky | null; isDay: boolean }[];
  days: {
    date: string;
    min: number;
    max: number;
    rainChance: number | null;
    /** mm */
    rain: number | null;
    uv: number | null;
    sky: Sky | null;
  }[];
}

export const FORECAST_QUERY = new URLSearchParams({
  current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
  hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
  daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max',
  forecast_days: '7',
  timezone: 'auto',
}).toString();

const HOURS_SHOWN = 12;

/** Grupos dos códigos de tempo da OMM usados pelo Open-Meteo. */
export function skyOf(code: unknown): Sky | null {
  if (typeof code !== 'number') return null;
  if (code <= 1) return 'clear';
  if (code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  return code >= 95 && code <= 99 ? 'storm' : null;
}

type Series = Record<string, unknown[] | undefined> & { time: string[] };

const optional = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

export function parseForecast(raw: unknown): Forecast {
  const { current, hourly, daily } = (raw ?? {}) as { current?: Record<string, unknown>; hourly?: Series; daily?: Series };
  const temperature = optional(current?.temperature_2m);
  if (!current || typeof current.time !== 'string' || temperature === null || !hourly?.time || !daily?.time) {
    throw new Error('Unexpected forecast format');
  }

  // Mesmo formato e mesmo fuso: comparar os textos basta.
  const thisHour = `${current.time.slice(0, 13)}:00`;
  const hours = hourly.time.flatMap((time, index) => {
    const value = optional(hourly.temperature_2m?.[index]);
    if (time <= thisHour || value === null) return [];
    return [
      {
        time,
        temperature: value,
        rainChance: optional(hourly.precipitation_probability?.[index]),
        sky: skyOf(hourly.weather_code?.[index]),
        isDay: hourly.is_day?.[index] !== 0,
      },
    ];
  });
  const days = daily.time.flatMap((date, index) => {
    const min = optional(daily.temperature_2m_min?.[index]);
    const max = optional(daily.temperature_2m_max?.[index]);
    if (min === null || max === null) return [];
    return [
      {
        date,
        min,
        max,
        rainChance: optional(daily.precipitation_probability_max?.[index]),
        rain: optional(daily.precipitation_sum?.[index]),
        uv: optional(daily.uv_index_max?.[index]),
        sky: skyOf(daily.weather_code?.[index]),
      },
    ];
  });

  return {
    now: {
      time: current.time,
      temperature,
      feelsLike: optional(current.apparent_temperature),
      humidity: optional(current.relative_humidity_2m),
      wind: optional(current.wind_speed_10m),
      sky: skyOf(current.weather_code),
      isDay: current.is_day !== 0,
    },
    hours: hours.slice(0, HOURS_SHOWN),
    days,
  };
}
