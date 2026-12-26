import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getPastDay } from '../../services/publicData';
import { FIRST_PAST_DAY } from '../../utils/climate';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { SKY_ICONS, SKY_NAMES } from './sky';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Tempo em um dia do passado',
    city: 'Cidade',
    date: 'Dia',
    badDate: (last: string) => `Escolha um dia entre 01/01/1940 e ${last}.`,
    loading: 'Procurando esse dia…',
    unavailable: 'Não foi possível consultar esse dia agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    unknown: 'Ainda não há dados desse dia. Tente um dia anterior.',
    highest: 'Máxima',
    lowest: 'Mínima',
    rain: 'Chuva no dia',
    wind: 'Vento mais forte',
    source: 'Dados do tempo:',
    hint: 'Os números são reconstruídos por um modelo que junta medições antigas do mundo todo (ERA5). Mostram bem como foi o dia, mas podem diferir do termômetro da cidade, e uma chuva forte e localizada pode sair mais fraca. A neve de Curitiba em 17/07/1975, por exemplo, aparece como garoa. O desenho do céu mostra o momento mais fechado do dia. O Open-Meteo recebe só as coordenadas da cidade e a data.',
  },
  en: {
    locale: 'en-US',
    heading: 'Weather on a past day',
    city: 'City',
    date: 'Day',
    badDate: (last: string) => `Choose a day between 1/1/1940 and ${last}.`,
    loading: 'Looking up that day…',
    unavailable: 'Could not look up that day right now. Check your connection.',
    retry: 'Try again',
    unknown: 'There is no data for that day yet. Try an earlier one.',
    highest: 'High',
    lowest: 'Low',
    rain: 'Rain that day',
    wind: 'Strongest wind',
    source: 'Weather data:',
    hint: 'The numbers are rebuilt by a model that combines old measurements from all over the world (ERA5). They give a good picture of the day but may differ from the local thermometer, and heavy local rain may come out weaker. The rare snow in Curitiba on July 17, 1975, for example, shows as drizzle. The sky icon shows the worst moment of the day. Open-Meteo only receives the coordinates of the city and the date.',
  },
};

const load = (key: string) => {
  const [latitude, longitude, date] = key.split(',');
  return getPastDay(Number(latitude), Number(longitude), date);
};

const yesterday = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toLocaleDateString('sv-SE');
};

export function PastWeatherForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [city, setCity] = useState<FoundCity | null>(null);
  const [date, setDate] = useState('');
  const [last] = useState(yesterday);
  const validDate = date >= FIRST_PAST_DAY && date <= last;
  const { data, failed, retry } = useLoad(city && validDate ? `${city.latitude},${city.longitude},${date}` : null, load);

  const number = (value: number, digits = 1) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const format = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${day}T00:00Z`).toLocaleDateString(t.locale, { ...options, timeZone: 'UTC' });
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="past-weather-city" label={t.city} onSelect={setCity} />

      <label htmlFor="past-weather-date">{t.date}</label>
      <input
        id="past-weather-date"
        type="date"
        min={FIRST_PAST_DAY}
        max={last}
        value={date}
        onChange={(event) => setDate(event.target.value)}
      />
      {/* Enquanto se digita o ano, ele passa por 0001, 0019… */}
      {date >= '1000' && !validDate && (
        <p className="error" role="alert">
          {t.badDate(format(last, {}))}
        </p>
      )}

      {city && validDate && !data && !failed && <p role="status">{t.loading}</p>}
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
      {data === 'unknown' && <p role="status">{t.unknown}</p>}

      {city && data && data !== 'unknown' && (
        <div className="result">
          <h4>
            {city.name} ({city.uf})
          </h4>
          <p>{format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          {data.sky && (
            <p>
              <span aria-hidden="true">{SKY_ICONS[data.sky]}</span> <strong>{SKY_NAMES[language][data.sky]}</strong>
            </p>
          )}
          <dl className="geography-facts">
            {fact(t.highest, `${number(data.max)} °C`)}
            {fact(t.lowest, `${number(data.min)} °C`)}
            {data.rain !== null && fact(t.rain, `${number(data.rain)} mm`)}
            {data.wind !== null && fact(t.wind, `${number(data.wind, 0)} km/h`)}
          </dl>
          <p>
            {t.source}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>{' '}
            (Copernicus ERA5)
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
