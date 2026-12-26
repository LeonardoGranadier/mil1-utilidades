import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getHolidayCountries, getWorldHolidays } from '../../services/publicData';
import { holidayName, YEARS_AROUND, type HolidayKind } from '../../utils/worldHolidays';
import { flagUrl } from './continents';
import { COUNTRIES } from './countries';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Feriados pelo mundo',
    country: 'País',
    choose: 'Escolha um país',
    year: 'Ano',
    badYear: (first: number, last: number) => `Digite um ano entre ${first} e ${last}.`,
    loading: 'Consultando os feriados…',
    unavailable: 'Não foi possível consultar os feriados agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    none: 'Não há feriados cadastrados para esse ano.',
    summary: (total: number, weekdays: number) =>
      `${total} ${total === 1 ? 'feriado vale' : 'feriados valem'} no país todo; ${weekdays} ${weekdays === 1 ? 'cai' : 'caem'} de segunda a sexta.`,
    next: 'Próximo feriado nacional:',
    kinds: {
      bank: 'só bancos',
      school: 'só escolas',
      authorities: 'só repartições públicas',
      optional: 'facultativo',
      observance: 'data comemorativa, sem folga',
    } satisfies Record<Exclude<HolidayKind, 'public'>, string>,
    regions: (list: string) => `só em parte do país: ${list}`,
    source: 'Fonte:',
    hint: 'Os dados são mantidos por voluntários e podem ter falhas, principalmente em datas que mudam por decreto. Antes de comprar uma passagem, confirme em uma fonte oficial do país. O serviço recebe só o país e o ano.',
  },
  en: {
    locale: 'en-US',
    heading: 'World holidays',
    country: 'Country',
    choose: 'Choose a country',
    year: 'Year',
    badYear: (first: number, last: number) => `Enter a year between ${first} and ${last}.`,
    loading: 'Looking up the holidays…',
    unavailable: 'Could not look up the holidays right now. Check your connection.',
    retry: 'Try again',
    none: 'There are no holidays on record for that year.',
    summary: (total: number, weekdays: number) =>
      `${total} nationwide ${total === 1 ? 'holiday' : 'holidays'}; ${weekdays} ${weekdays === 1 ? 'falls' : 'fall'} from Monday to Friday.`,
    next: 'Next nationwide holiday:',
    kinds: {
      bank: 'banks only',
      school: 'schools only',
      authorities: 'government offices only',
      optional: 'optional',
      observance: 'observance, not a day off',
    } satisfies Record<Exclude<HolidayKind, 'public'>, string>,
    regions: (list: string) => `only in part of the country: ${list}`,
    source: 'Source:',
    hint: 'The data is kept by volunteers and may have gaps, mainly for dates set by decree. Before you book a trip, check an official source in the country. The service only receives the country and the year.',
  },
};

const loadCountries = () => getHolidayCountries();
const loadHolidays = (key: string) => {
  const [country, year] = key.split('/');
  return getWorldHolidays(country, Number(year));
};

const isWeekday = (date: string) => ![0, 6].includes(new Date(`${date}T00:00Z`).getUTCDay());

export function WorldHolidaysForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const currentYear = Number(today.slice(0, 4));
  const [country, setCountry] = useState('');
  const [yearText, setYearText] = useState(String(currentYear));
  const year = /^\d{4}$/.test(yearText.trim()) ? Number(yearText) : NaN;
  const validYear = Math.abs(year - currentYear) <= YEARS_AROUND;

  const countries = useLoad('all', loadCountries);
  const holidays = useLoad(country && validYear ? `${country}/${year}` : null, loadHolidays);

  const regionNames = new Intl.DisplayNames(t.locale, { type: 'region' });
  const nameOf = (code: string) => COUNTRIES.find((item) => item.code === code)?.name[language] ?? regionNames.of(code) ?? code;
  const options = (countries.data ?? [])
    .map((code) => ({ code, name: nameOf(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, t.locale));

  const format = (date: string, format: Intl.DateTimeFormatOptions) =>
    new Date(`${date}T00:00Z`).toLocaleDateString(t.locale, { ...format, timeZone: 'UTC' });

  const failed = countries.failed || holidays.failed;
  const loading = (!countries.data && !countries.failed) || (country && validYear && !holidays.data && !holidays.failed);
  const nationwide = (holidays.data ?? []).filter(({ kind, regions }) => kind === 'public' && regions.length === 0);
  const dates = new Set(nationwide.map(({ date }) => date));
  const next = year === currentYear ? nationwide.find(({ date }) => date >= today) : undefined;

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="holidays-country">{t.country}</label>
      <select id="holidays-country" value={country} disabled={!countries.data} onChange={(event) => setCountry(event.target.value)}>
        <option value="">{t.choose}</option>
        {options.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>

      <label htmlFor="holidays-year">{t.year}</label>
      <input
        id="holidays-year"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        value={yearText}
        onChange={(event) => setYearText(event.target.value)}
      />
      {yearText.trim().length === 4 && !validYear && (
        <p className="error" role="alert">
          {t.badYear(currentYear - YEARS_AROUND, currentYear + YEARS_AROUND)}
        </p>
      )}

      {loading && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={countries.failed ? countries.retry : holidays.retry}>
            {t.retry}
          </button>
        </>
      )}

      {holidays.data && (
        <div className="result">
          <h4 className="holidays-title">
            {COUNTRIES.some(({ code }) => code === country) && <img src={flagUrl(country)} alt="" />}
            {nameOf(country)}, {year}
          </h4>
          {holidays.data.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <>
              <p>{t.summary(dates.size, [...dates].filter(isWeekday).length)}</p>
              {next && (
                <p>
                  {t.next} <strong>{holidayName(next.name, language)}</strong>, {format(next.date, { day: 'numeric', month: 'long' })}
                </p>
              )}
              <ul className="holidays-list">
                {holidays.data.map(({ date, name, localName, kind, regions }, index) => {
                  const shown = holidayName(name, language);
                  const notes = [
                    kind === 'public' ? null : t.kinds[kind],
                    regions.length > 0 ? t.regions(regions.join(', ')) : null,
                  ].filter(Boolean);
                  return (
                    <li key={index}>
                      <span>
                        {format(date, { day: '2-digit', month: 'short' }).replace('.', '')}
                        <small>{format(date, { weekday: 'long' })}</small>
                      </span>
                      <span>
                        <strong>{shown}</strong>
                        {localName !== shown && <small>{localName}</small>}
                        {notes.length > 0 && <small className="holidays-note">{notes.join('; ')}</small>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <p>
            {t.source}{' '}
            <a href="https://date.nager.at/" target="_blank" rel="noreferrer">
              Nager.Date
            </a>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
