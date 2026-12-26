import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getOnThisDay } from '../../services/publicData';
import { daysInMonth, type DayEventType } from '../../utils/onThisDay';
import '../geography/geography.css';
import { useLoad } from '../geography/useLoad';
import './curiosities.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Neste dia na história',
    day: 'Dia',
    month: 'Mês',
    type: 'O que mostrar',
    types: {
      events: 'Acontecimentos',
      births: 'Nascimentos',
      deaths: 'Mortes',
      holidays: 'Datas comemorativas',
    } satisfies Record<DayEventType, string>,
    before: (year: number) => `${year} a.C.`,
    loading: 'Consultando a Wikipédia…',
    none: 'A Wikipédia não lista nada para esse dia.',
    unavailable: 'Não foi possível consultar a Wikipédia agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    showAll: 'Mostrar todos',
    hint: 'Fonte: Wikipédia (CC BY-SA), escrita por voluntários. Confira em outra fonte antes de usar em um trabalho.',
  },
  en: {
    locale: 'en-US',
    heading: 'On this day',
    day: 'Day',
    month: 'Month',
    type: 'What to show',
    types: {
      events: 'Events',
      births: 'Births',
      deaths: 'Deaths',
      holidays: 'Holidays and observances',
    } satisfies Record<DayEventType, string>,
    before: (year: number) => `${year} BC`,
    loading: 'Looking up Wikipedia…',
    none: 'Wikipedia lists nothing for this day.',
    unavailable: 'Could not reach Wikipedia right now. Check your connection.',
    retry: 'Try again',
    showAll: 'Show all',
    hint: 'Source: Wikipedia (CC BY-SA), written by volunteers. Check another source before using it in school or work.',
  },
};

const FIRST_SHOWN = 15;

const load = (key: string) => {
  const [language, type, month, day] = key.split('/');
  return getOnThisDay(language as 'pt' | 'en', type as DayEventType, Number(month), Number(day));
};

export function OnThisDayForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [today] = useState(() => new Date());
  const [day, setDay] = useState(today.getDate());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [type, setType] = useState<DayEventType>('events');
  const key = `${language}/${type}/${month}/${day}`;
  // Guarda de qual lista é, para a próxima voltar a abrir resumida.
  const [expanded, setExpanded] = useState('');
  const { data, failed, retry } = useLoad(key, load);

  const visible = expanded === key ? (data ?? []) : (data ?? []).slice(0, FIRST_SHOWN);
  const monthName = (value: number) => new Date(2024, value - 1, 1).toLocaleDateString(t.locale, { month: 'long' });
  const title = new Date(2024, month - 1, day).toLocaleDateString(t.locale, { day: 'numeric', month: 'long' });

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <div className="trip-fields">
        <div>
          <label htmlFor="day-day">{t.day}</label>
          <select id="day-day" value={day} onChange={(event) => setDay(Number(event.target.value))}>
            {Array.from({ length: daysInMonth(month) }, (_, index) => (
              <option key={index + 1}>{index + 1}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="day-month">{t.month}</label>
          <select
            id="day-month"
            value={month}
            onChange={(event) => {
              const value = Number(event.target.value);
              setMonth(value);
              setDay(Math.min(day, daysInMonth(value)));
            }}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {monthName(index + 1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label htmlFor="day-type">{t.type}</label>
      <select id="day-type" value={type} onChange={(event) => setType(event.target.value as DayEventType)}>
        {Object.entries(t.types).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {!data && !failed && <p role="status">{t.loading}</p>}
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

      {data && (
        <div className="result">
          <h4>
            {title}: {t.types[type].toLowerCase()}
          </h4>
          {data.length === 0 && <p>{t.none}</p>}
          <ul className="day-list">
            {visible.map((event, index) => (
              <li key={`${key}-${index}`}>
                {event.thumbnail && <img src={event.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                <span>
                  {event.year !== null && <strong>{event.year < 0 ? t.before(-event.year) : event.year}</strong>}
                  {event.url ? (
                    <a href={event.url} target="_blank" rel="noreferrer">
                      {event.text}
                    </a>
                  ) : (
                    event.text
                  )}
                </span>
              </li>
            ))}
          </ul>
          {visible.length < data.length && (
            <button type="button" onClick={() => setExpanded(key)}>
              {t.showAll} ({data.length})
            </button>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
