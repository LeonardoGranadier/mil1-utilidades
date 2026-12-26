import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getSunTimes, getYearExtremes, todayAt } from '../../utils/sunTimes';
import { BRAZIL_CITIES } from './brazilCities';
import { BRAZIL_STATES } from './brazilStates';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Nascer e pôr do sol',
    state: 'Estado',
    city: 'Cidade',
    date: 'Data',
    today: 'Hoje',
    badDate: (from: string, to: string) => `Escolha uma data entre ${from} e ${to}.`,
    sunrise: '🌅 Nascer do sol',
    sunset: '🌇 Pôr do sol',
    dayLength: 'Duração do dia',
    noon: 'Sol mais alto',
    dawn: 'Começa a clarear',
    dusk: 'Termina de escurecer',
    longest: 'Dia mais longo do ano',
    shortest: 'Dia mais curto do ano',
    minute: 'min',
    hint: 'Horário local da cidade, sem horário de verão. Morros, prédios e o clima podem mudar o momento em que você vê o sol. O cálculo é feito no seu navegador: nada é enviado.',
  },
  en: {
    locale: 'en-US',
    heading: 'Sunrise and sunset',
    state: 'State',
    city: 'City',
    date: 'Date',
    today: 'Today',
    badDate: (from: string, to: string) => `Choose a date between ${from} and ${to}.`,
    sunrise: '🌅 Sunrise',
    sunset: '🌇 Sunset',
    dayLength: 'Day length',
    noon: 'Sun at its highest',
    dawn: 'First light',
    dusk: 'Last light',
    longest: 'Longest day of the year',
    shortest: 'Shortest day of the year',
    minute: 'min',
    hint: 'Local time in the city, with no daylight saving time. Hills, buildings and the weather may change when you see the sun. The calculation runs in your browser: nothing is sent.',
  },
};

// Antes de 2020 parte do Brasil tinha horário de verão, que não é calculado.
const FIRST_DATE = '2020-01-01';
const LAST_DATE = '2050-12-31';
const DAY = 1440;

const states = [...BRAZIL_STATES].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
const findState = (id: number) => BRAZIL_STATES.find((state) => state.id === id)!;
const SAO_PAULO = 35;

export function SunTimesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [stateId, setStateId] = useState(SAO_PAULO);
  const [cityName, setCityName] = useState(findState(SAO_PAULO).capital);
  // `null` é "hoje", que depende do fuso da cidade.
  const [chosenDate, setChosenDate] = useState<string | null>(null);

  const cities = BRAZIL_CITIES[stateId];
  const [, latitude, longitude, utcOffset] = cities.find(([name]) => name === cityName) ?? cities[0];
  const place = { latitude, longitude, utcOffset };
  const date = chosenDate ?? todayAt(utcOffset);
  // Datas ISO se comparam como texto; campo vazio cai fora do intervalo.
  const valid = date >= FIRST_DATE && date <= LAST_DATE;

  const sun = valid ? getSunTimes(date, place) : null;
  const extremes = valid ? getYearExtremes(date, place) : null;

  const day = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(t.locale, { timeZone: 'UTC', ...options });
  const clock = (minutes: number) =>
    new Date(Math.round(minutes) * 60_000).toLocaleTimeString(t.locale, { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });
  const length = (minutes: number) => `${Math.floor(Math.round(minutes) / 60)} h ${Math.round(minutes) % 60} ${t.minute}`;
  const position = (minutes: number) => `${((minutes / DAY) * 100).toFixed(2)}%`;

  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="sun-state">{t.state}</label>
      <select
        id="sun-state"
        value={stateId}
        onChange={(event) => {
          const next = Number(event.target.value);
          setStateId(next);
          setCityName(findState(next).capital);
        }}
      >
        {states.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      <label htmlFor="sun-city">{t.city}</label>
      <select id="sun-city" value={cityName} onChange={(event) => setCityName(event.target.value)}>
        {cities.map(([name]) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <label htmlFor="sun-date">{t.date}</label>
      <input
        id="sun-date"
        type="date"
        min={FIRST_DATE}
        max={LAST_DATE}
        value={date}
        onChange={(event) => setChosenDate(event.target.value)}
      />
      {chosenDate !== null && (
        <button type="button" className="quiz-next" onClick={() => setChosenDate(null)}>
          {t.today}
        </button>
      )}

      {!valid && (
        <p className="error" role="alert">
          {t.badDate(day(FIRST_DATE, {}), day(LAST_DATE, {}))}
        </p>
      )}

      {sun && extremes && (
        <div className="result">
          <h4>
            {cityName}, {day(date, { dateStyle: 'long' })}
          </h4>
          <div className="sun-day" aria-hidden="true">
            <span className="twilight" style={{ left: position(sun.dawn), width: position(sun.dusk - sun.dawn) }} />
            <span className="daylight" style={{ left: position(sun.sunrise), width: position(sun.dayLength) }} />
          </div>
          <dl className="geography-facts">
            {fact(t.sunrise, clock(sun.sunrise))}
            {fact(t.sunset, clock(sun.sunset))}
            {fact(t.dayLength, length(sun.dayLength))}
            {fact(t.noon, clock(sun.noon))}
            {fact(t.dawn, clock(sun.dawn))}
            {fact(t.dusk, clock(sun.dusk))}
            {fact(
              t.longest,
              `${day(extremes.longest.date, { day: 'numeric', month: 'short' })} (${length(extremes.longest.dayLength)})`,
            )}
            {fact(
              t.shortest,
              `${day(extremes.shortest.date, { day: 'numeric', month: 'short' })} (${length(extremes.shortest.dayLength)})`,
            )}
          </dl>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
