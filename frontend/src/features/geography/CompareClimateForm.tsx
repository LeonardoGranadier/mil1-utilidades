import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getClimate } from '../../services/publicData';
import { climatePeriod, type ClimateMonth } from '../../utils/climate';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { useLoad } from './useLoad';
import './geography.css';

type Metric = keyof ClimateMonth;

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Comparar o clima de cidades',
    city: (side: number) => `Cidade ${side}`,
    choose: 'Escolha duas cidades para comparar.',
    loading: 'Juntando 10 anos de dados…',
    unavailable: 'Não foi possível consultar o clima agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    year: 'No ano',
    averageMax: 'Máxima média',
    averageMin: 'Mínima média',
    hottest: 'Mês mais quente',
    coldest: 'Mês mais frio',
    rain: 'Chuva por ano',
    rainyDays: 'Dias de chuva por ano',
    wettest: 'Mês mais chuvoso',
    show: 'Ver mês a mês',
    metrics: {
      max: 'Temperatura máxima (°C)',
      min: 'Temperatura mínima (°C)',
      rain: 'Chuva (mm)',
      rainyDays: 'Dias com chuva',
    } satisfies Record<Metric, string>,
    source: 'Dados do clima:',
    hint: 'São médias dos últimos 10 anos completos, reconstruídas por um modelo com medições do mundo todo (ERA5); podem diferir um pouco das estações oficiais. Conta como dia de chuva o que teve 1 mm ou mais. O Open-Meteo recebe só as coordenadas das cidades.',
  },
  en: {
    locale: 'en-US',
    heading: 'Compare the climate of cities',
    city: (side: number) => `City ${side}`,
    choose: 'Choose two cities to compare.',
    loading: 'Putting 10 years of data together…',
    unavailable: 'Could not look up the climate right now. Check your connection.',
    retry: 'Try again',
    year: 'Over the year',
    averageMax: 'Average high',
    averageMin: 'Average low',
    hottest: 'Hottest month',
    coldest: 'Coldest month',
    rain: 'Rain per year',
    rainyDays: 'Rainy days per year',
    wettest: 'Wettest month',
    show: 'Month by month',
    metrics: {
      max: 'High temperature (°C)',
      min: 'Low temperature (°C)',
      rain: 'Rain (mm)',
      rainyDays: 'Rainy days',
    } satisfies Record<Metric, string>,
    source: 'Climate data:',
    hint: 'These are averages of the last 10 full years, rebuilt by a model from measurements all over the world (ERA5); they may differ a little from official stations. A rainy day has 1 mm or more. Open-Meteo only receives the coordinates of the cities.',
  },
};

const load = (point: string) => {
  const [latitude, longitude] = point.split(',').map(Number);
  return getClimate(latitude, longitude);
};
const keyOf = (city: FoundCity | null) => city && `${city.latitude},${city.longitude}`;

const sum = (months: ClimateMonth[], metric: Metric) => months.reduce((total, month) => total + month[metric], 0);
/** Posição do mês com o maior valor. */
const peak = (values: number[]) => values.indexOf(Math.max(...values));

export function CompareClimateForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [first, setFirst] = useState<FoundCity | null>(null);
  const [second, setSecond] = useState<FoundCity | null>(null);
  const [metric, setMetric] = useState<Metric>('max');
  const climates = [useLoad(keyOf(first), load), useLoad(keyOf(second), load)];
  const [from, to] = climatePeriod();

  const failed = climates.some((climate) => climate.failed);
  const data = climates.flatMap((climate) => (climate.data ? [climate.data] : []));
  const ready = first && second && data.length === 2;

  const number = (value: number, digits = 0) =>
    value.toLocaleString(t.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const month = (index: number, style: 'short' | 'long' = 'short') =>
    new Date(Date.UTC(2026, index, 1)).toLocaleDateString(t.locale, { timeZone: 'UTC', month: style }).replace('.', '');
  const digits = metric === 'rain' || metric === 'rainyDays' ? 0 : 1;
  // Mínimas perto de zero existem na serra; abaixo dele a barra some e fica o número.
  const highest = Math.max(1, ...data.flatMap((months) => months.map((item) => item[metric])));

  const rows: [label: string, value: (months: ClimateMonth[]) => string][] = [
    [t.averageMax, (months) => `${number(sum(months, 'max') / 12, 1)} °C`],
    [t.averageMin, (months) => `${number(sum(months, 'min') / 12, 1)} °C`],
    [t.hottest, (months) => month(peak(months.map(({ max }) => max)), 'long')],
    [t.coldest, (months) => month(peak(months.map(({ min }) => -min)), 'long')],
    [t.rain, (months) => `${number(sum(months, 'rain'))} mm`],
    [t.rainyDays, (months) => number(sum(months, 'rainyDays'))],
    [t.wettest, (months) => month(peak(months.map(({ rain }) => rain)), 'long')],
  ];

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="climate-city-1" label={t.city(1)} onSelect={setFirst} />
      <CitySearch id="climate-city-2" label={t.city(2)} onSelect={setSecond} />

      {!(first && second) && <p role="status">{t.choose}</p>}
      {first && second && !ready && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={() => climates.forEach((climate) => climate.failed && climate.retry())}>
            {t.retry}
          </button>
        </>
      )}

      {ready && (
        <div className="result">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">{t.year}</th>
                {[first, second].map((city, side) => (
                  <th key={side} scope="col">
                    <span className={`climate-key climate-side-${side + 1}`} aria-hidden="true" />
                    {city.name} ({city.uf})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {data.map((months, side) => (
                    <td key={side}>{value(months)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <label htmlFor="climate-metric">{t.show}</label>
          <select id="climate-metric" value={metric} onChange={(event) => setMetric(event.target.value as Metric)}>
            {(Object.keys(t.metrics) as Metric[]).map((id) => (
              <option key={id} value={id}>
                {t.metrics[id]}
              </option>
            ))}
          </select>
          <p className="climate-legend">
            {[first, second].map((city, side) => (
              <span key={side}>
                <span className={`climate-key climate-side-${side + 1}`} aria-hidden="true" />
                {city.name}
              </span>
            ))}
          </p>
          <dl className="solar-months climate-months" aria-label={t.metrics[metric]}>
            {data[0].map((_, index) => (
              <div key={index}>
                <dt>{month(index)}</dt>
                {data.map((months, side) => {
                  const value = months[index][metric];
                  return (
                    <dd key={side}>
                      <span
                        className={`solar-bar climate-side-${side + 1}`}
                        style={{ width: `calc((100% - 5em) * ${Math.max(0, value / highest)})` }}
                        aria-hidden="true"
                      />
                      <span className="sr-only">{side === 0 ? first.name : second.name}: </span>
                      <span>{number(value, digits)}</span>
                    </dd>
                  );
                })}
              </div>
            ))}
          </dl>
          <p>
            {t.source}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>{' '}
            (Copernicus ERA5, {from}–{to})
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
