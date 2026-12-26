import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getForecast } from '../../services/publicData';
import type { Sky } from '../../utils/weather';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Previsão do tempo',
    search: 'Cidade',
    now: (time: string) => `Agora, ${time} na cidade`,
    sky: {
      clear: 'Céu limpo',
      partly: 'Parcialmente nublado',
      cloudy: 'Nublado',
      fog: 'Neblina',
      drizzle: 'Garoa',
      rain: 'Chuva',
      snow: 'Neve',
      storm: 'Tempestade',
    } satisfies Record<Sky, string>,
    feelsLike: 'Sensação',
    humidity: 'Umidade',
    wind: 'Vento',
    hours: 'Próximas horas',
    days: 'Próximos dias',
    today: 'Hoje',
    rain: 'Chuva',
    loading: 'Buscando a previsão…',
    unavailable: 'Não foi possível buscar a previsão agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    source: 'Dados do tempo:',
    hint: 'A previsão vem de modelos e pode errar. Em caso de risco, siga a Defesa Civil e o INMET.',
  },
  en: {
    locale: 'en-US',
    heading: 'Weather forecast',
    search: 'City',
    now: (time: string) => `Now, ${time} in the city`,
    sky: {
      clear: 'Clear sky',
      partly: 'Partly cloudy',
      cloudy: 'Cloudy',
      fog: 'Fog',
      drizzle: 'Drizzle',
      rain: 'Rain',
      snow: 'Snow',
      storm: 'Thunderstorm',
    } satisfies Record<Sky, string>,
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    hours: 'Next hours',
    days: 'Next days',
    today: 'Today',
    rain: 'Rain',
    loading: 'Getting the forecast…',
    unavailable: 'Could not get the forecast right now. Check your connection.',
    retry: 'Try again',
    source: 'Weather data:',
    hint: 'Forecasts come from models and can be wrong. In case of danger, follow the local authorities.',
  },
};

const ICONS: Record<Sky, string> = {
  clear: '☀️',
  partly: '⛅',
  cloudy: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  rain: '🌧️',
  snow: '❄️',
  storm: '⛈️',
};

const load = (point: string) => {
  const [latitude, longitude] = point.split(',').map(Number);
  return getForecast(latitude, longitude);
};

export function WeatherForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [city, setCity] = useState<FoundCity | null>(null);
  const { data, failed, retry } = useLoad(city && `${city.latitude},${city.longitude}`, load);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  // `+ 0` evita mostrar "-0°".
  const degrees = (value: number) => `${number(Math.round(value) + 0)}°`;
  // Os horários já vêm no fuso da cidade; lidos como UTC, não mudam.
  const format = (local: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${local.length === 10 ? `${local}T00:00` : local}Z`).toLocaleString(t.locale, { ...options, timeZone: 'UTC' });
  const time = (local: string) => format(local, { hour: '2-digit', minute: '2-digit' });
  const icon = (sky: Sky | null, night = false) =>
    sky && (
      <span role="img" aria-label={t.sky[sky]} title={t.sky[sky]}>
        {night && sky === 'clear' ? '🌙' : ICONS[sky]}
      </span>
    );
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="weather-city" label={t.search} onSelect={setCity} />

      {city && !data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )}

      {city && data && (
        <div className="result">
          <h4>
            {city.name} ({city.uf})
          </h4>
          <p>{t.now(time(data.now.time))}</p>
          <p className="weather-now">
            {icon(data.now.sky, !data.now.isDay)} <strong>{degrees(data.now.temperature)}C</strong>
            {data.now.sky && <span>{t.sky[data.now.sky]}</span>}
          </p>
          <dl className="geography-facts">
            {data.now.feelsLike !== null && fact(t.feelsLike, `${degrees(data.now.feelsLike)}C`)}
            {data.now.humidity !== null && fact(t.humidity, `${number(data.now.humidity)}%`)}
            {data.now.wind !== null && fact(t.wind, `${number(data.now.wind)} km/h`)}
          </dl>

          <h5>{t.hours}</h5>
          {/* tabIndex: a faixa rola de lado e precisa funcionar pelo teclado. */}
          <ul className="weather-hours" tabIndex={0} aria-label={t.hours}>
            {data.hours.map((hour) => (
              <li key={hour.time}>
                <small>{time(hour.time)}</small>
                {icon(hour.sky, !hour.isDay)}
                <strong>{degrees(hour.temperature)}</strong>
                {hour.rainChance !== null && <small>💧 {number(hour.rainChance)}%</small>}
              </li>
            ))}
          </ul>

          <h5>{t.days}</h5>
          <ul className="weather-days">
            {data.days.map((day) => (
              <li key={day.date}>
                <span className="weather-icon">{icon(day.sky)}</span>
                <span>
                  <strong>
                    {day.date === data.now.time.slice(0, 10)
                      ? t.today
                      : format(day.date, { weekday: 'short', day: 'numeric', month: 'numeric' })}
                  </strong>
                  <small>
                    {[
                      day.rainChance !== null &&
                        `${t.rain} ${number(day.rainChance)}%${day.rain ? ` (${number(day.rain, 1)} mm)` : ''}`,
                      day.uv !== null && `UV ${number(day.uv)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </span>
                <span className="weather-range">
                  {degrees(day.min)} / <strong>{degrees(day.max)}</strong>
                </span>
              </li>
            ))}
          </ul>

          <p>
            {t.source}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo.com
            </a>{' '}
            (CC BY 4.0)
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
