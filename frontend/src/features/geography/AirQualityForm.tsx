import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getAirQuality } from '../../services/publicData';
import { airLevel, type AirLevel, type Pollutant } from '../../utils/airQuality';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Qualidade do ar',
    search: 'Cidade',
    now: (time: string) => `Agora, ${time} na cidade`,
    index: 'Índice (AQI)',
    levels: {
      good: ['Boa', 'Aproveite para ficar ao ar livre.'],
      moderate: ['Moderada', 'Tudo bem para a maioria. Quem é muito sensível à poluição deve prestar atenção a sintomas.'],
      sensitive: ['Ruim para grupos sensíveis', 'Crianças, idosos e quem tem asma ou doença do coração devem evitar esforço longo ao ar livre.'],
      unhealthy: ['Ruim', 'Reduza o esforço ao ar livre. Grupos sensíveis devem evitar.'],
      veryUnhealthy: ['Muito ruim', 'Evite exercícios ao ar livre e deixe as janelas fechadas.'],
      hazardous: ['Perigosa', 'Fique em local fechado e siga as orientações da Defesa Civil.'],
    } satisfies Record<AirLevel, [string, string]>,
    pollutants: {
      pm25: 'Partículas finas (PM2,5)',
      pm10: 'Partículas (PM10)',
      ozone: 'Ozônio',
      nitrogenDioxide: 'Dióxido de nitrogênio',
    } satisfies Record<Pollutant, string>,
    worst: 'Pior hora prevista',
    today: 'Hoje',
    tomorrow: 'Amanhã',
    at: (index: string, level: string, time: string) => `${index} (${level}), às ${time}`,
    loading: 'Consultando a qualidade do ar…',
    unavailable: 'Não foi possível consultar a qualidade do ar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    source: 'Dados: CAMS (Copernicus), por',
    hint: 'Estimativa de um modelo para uma área grande, não a medição de um aparelho. Usa o índice dos Estados Unidos, diferente do brasileiro. Não substitui orientação médica.',
  },
  en: {
    locale: 'en-US',
    heading: 'Air quality',
    search: 'City',
    now: (time: string) => `Now, ${time} in the city`,
    index: 'Index (US AQI)',
    levels: {
      good: ['Good', 'Enjoy some time outdoors.'],
      moderate: ['Moderate', 'Fine for most people. Those very sensitive to pollution should watch for symptoms.'],
      sensitive: ['Unhealthy for sensitive groups', 'Children, older adults and people with asthma or heart disease should avoid long outdoor effort.'],
      unhealthy: ['Unhealthy', 'Cut down on outdoor effort. Sensitive groups should avoid it.'],
      veryUnhealthy: ['Very unhealthy', 'Avoid outdoor exercise and keep the windows closed.'],
      hazardous: ['Hazardous', 'Stay indoors and follow the local authorities.'],
    } satisfies Record<AirLevel, [string, string]>,
    pollutants: {
      pm25: 'Fine particles (PM2.5)',
      pm10: 'Particles (PM10)',
      ozone: 'Ozone',
      nitrogenDioxide: 'Nitrogen dioxide',
    } satisfies Record<Pollutant, string>,
    worst: 'Worst hour expected',
    today: 'Today',
    tomorrow: 'Tomorrow',
    at: (index: string, level: string, time: string) => `${index} (${level}), at ${time}`,
    loading: 'Checking the air quality…',
    unavailable: 'Could not check the air quality right now. Check your connection.',
    retry: 'Try again',
    source: 'Data: CAMS (Copernicus), through',
    hint: 'A model estimate for a large area, not a reading from a local sensor. Uses the US index. It does not replace medical advice.',
  },
};

const load = (point: string) => {
  const [latitude, longitude] = point.split(',').map(Number);
  return getAirQuality(latitude, longitude);
};

export function AirQualityForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [city, setCity] = useState<FoundCity | null>(null);
  const { data, failed, retry } = useLoad(city && `${city.latitude},${city.longitude}`, load);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  // Já vem na hora da cidade; lido como UTC, não muda.
  const time = (local: string) =>
    new Date(`${local}Z`).toLocaleTimeString(t.locale, { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });
  const fact = (label: string, value: string) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
  const level = data && airLevel(data.index);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="air-city" label={t.search} onSelect={setCity} />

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

      {city && data && level && (
        <div className="result">
          <h4>
            {city.name} ({city.uf})
          </h4>
          <p>{t.now(time(data.time))}</p>
          <p className={`air-level air-${level}`}>
            <strong>{t.levels[level][0]}</strong>
            <span>
              {t.index}: {number(data.index)}
            </span>
          </p>
          <p>{t.levels[level][1]}</p>

          <dl className="geography-facts">
            {(Object.keys(t.pollutants) as Pollutant[]).map((id) => {
              const value = data.pollutants[id];
              return value === null ? null : fact(t.pollutants[id], `${number(value, 1)} µg/m³`);
            })}
          </dl>

          {data.worst.length > 0 && (
            <>
              <h5>{t.worst}</h5>
              <dl className="geography-facts">
                {data.worst.map((item) =>
                  fact(
                    item.date === data.time.slice(0, 10) ? t.today : t.tomorrow,
                    t.at(number(item.index), t.levels[airLevel(item.index)][0].toLowerCase(), time(item.time)),
                  ),
                )}
              </dl>
            </>
          )}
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
