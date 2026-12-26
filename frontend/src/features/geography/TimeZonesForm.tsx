import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { dayDifference, instantOf, localOf, offsetAt } from '../../utils/timeZones';
import { ZONE_CITIES } from './zoneCities';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Fusos horários',
    base: 'Cidade de referência',
    when: 'Data e hora nessa cidade',
    now: 'Usar a hora de agora',
    invalid: 'Informe uma data entre 1970 e 2100, com a hora.',
    add: 'Adicionar cidade',
    choose: 'Escolha uma cidade',
    list: 'Horário nas outras cidades',
    remove: (city: string) => `Remover ${city}`,
    same: 'mesma hora',
    hint: 'O horário de verão de cada lugar já está na conta. A hora de agora vem do relógio do seu aparelho.',
  },
  en: {
    locale: 'en-US',
    heading: 'Time zones',
    base: 'Reference city',
    when: 'Date and time in that city',
    now: 'Use the current time',
    invalid: 'Enter a date between 1970 and 2100, with the time.',
    add: 'Add a city',
    choose: 'Choose a city',
    list: 'Time in the other cities',
    remove: (city: string) => `Remove ${city}`,
    same: 'same time',
    hint: 'Daylight saving time is already included. The current time comes from the clock of your device.',
  },
};

const DEFAULT_BASE = 'America/Sao_Paulo';
const DEFAULT_ZONES = ['America/Sao_Paulo', 'America/New_York', 'Europe/Lisbon', 'Europe/London', 'Asia/Tokyo'];

function deviceZone(): string {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return ZONE_CITIES.some(([id]) => id === zone) ? zone : DEFAULT_BASE;
}

export function TimeZonesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [base, setBase] = useState(deviceZone);
  const [zones, setZones] = useState(DEFAULT_ZONES);
  // `null`: acompanha o relógio.
  const [typed, setTyped] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (typed !== null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [typed]);

  const instant = typed === null ? now : instantOf(typed, base);
  const shown = zones.filter((zone) => zone !== base);
  const nameOf = (zone: string) => ZONE_CITIES.find(([id]) => id === zone)![language === 'pt' ? 1 : 2];
  const byName = [...ZONE_CITIES].sort((a, b) => nameOf(a[0]).localeCompare(nameOf(b[0]), t.locale));

  const difference = (zone: string, at: number) => {
    const minutes = offsetAt(zone, at) - offsetAt(base, at);
    if (minutes === 0) return t.same;
    const size = Math.abs(minutes);
    const hours = Math.floor(size / 60);
    return `${minutes > 0 ? '+' : '−'}${[hours && `${hours} h`, size % 60 && `${size % 60} min`].filter(Boolean).join(' ')}`;
  };
  const day = (zone: string, at: number) => {
    const days = dayDifference(at, zone, base);
    const relative = new Intl.RelativeTimeFormat(t.locale, { numeric: 'auto' }).format(days, 'day');
    const date = new Date(at).toLocaleDateString(t.locale, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short' });
    // "Amanhã" só faz sentido quando a referência é agora.
    return typed === null && days !== 0 ? `${relative}, ${date}` : date;
  };

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="zones-base">{t.base}</label>
      <select id="zones-base" value={base} onChange={(event) => setBase(event.target.value)}>
        {byName.map(([zone]) => (
          <option key={zone} value={zone}>
            {nameOf(zone)}
          </option>
        ))}
      </select>

      <label htmlFor="zones-when">{t.when}</label>
      <input
        id="zones-when"
        type="datetime-local"
        value={typed ?? localOf(now, base)}
        onChange={(event) => setTyped(event.target.value)}
      />
      {typed !== null && (
        <button
          type="button"
          className="zones-now"
          onClick={() => {
            setNow(Date.now());
            setTyped(null);
          }}
        >
          {t.now}
        </button>
      )}

      {instant === null ? (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      ) : (
        <ul className="zones-list" aria-label={t.list}>
          {shown.map((zone) => (
            <li key={zone}>
              <span>
                <strong>{nameOf(zone)}</strong>
                <small>
                  {day(zone, instant)} · {difference(zone, instant)}
                </small>
              </span>
              <time dateTime={new Date(instant).toISOString()}>
                {new Date(instant).toLocaleTimeString(t.locale, { timeZone: zone, hour: '2-digit', minute: '2-digit' })}
              </time>
              <button type="button" aria-label={t.remove(nameOf(zone))} onClick={() => setZones(zones.filter((id) => id !== zone))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <label htmlFor="zones-add">{t.add}</label>
      <select id="zones-add" value="" onChange={(event) => setZones([...zones, event.target.value])}>
        <option value="" disabled>
          {t.choose}
        </option>
        {byName
          .filter(([zone]) => zone !== base && !zones.includes(zone))
          .map(([zone]) => (
            <option key={zone} value={zone}>
              {nameOf(zone)}
            </option>
          ))}
      </select>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
