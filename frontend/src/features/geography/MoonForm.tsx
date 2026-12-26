import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { litPath, moonIllumination, nextPhases, phaseOfDay, type MoonPhase } from '../../utils/moon';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Fases da Lua',
    date: 'Data',
    invalid: 'Escolha uma data entre 1900 e 2100.',
    lit: (percent: string) => `${percent} iluminada`,
    next: 'Próximas fases',
    phases: {
      new: 'Lua nova',
      waxingCrescent: 'Crescente, indo para a metade',
      first: 'Quarto crescente',
      waxingGibbous: 'Crescente, quase cheia',
      full: 'Lua cheia',
      waningGibbous: 'Minguante, depois da cheia',
      last: 'Quarto minguante',
      waningCrescent: 'Minguante, quase nova',
    } satisfies Record<MoonPhase, string>,
    hint: 'Horários no fuso do seu aparelho. O desenho mostra a Lua como é vista do hemisfério sul. Calculado no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Moon phases',
    date: 'Date',
    invalid: 'Choose a date between 1900 and 2100.',
    lit: (percent: string) => `${percent} lit`,
    next: 'Next phases',
    phases: {
      new: 'New moon',
      waxingCrescent: 'Waxing crescent',
      first: 'First quarter',
      waxingGibbous: 'Waxing gibbous',
      full: 'Full moon',
      waningGibbous: 'Waning gibbous',
      last: 'Last quarter',
      waningCrescent: 'Waning crescent',
    } satisfies Record<MoonPhase, string>,
    hint: 'Times are in the time zone of your device. The drawing shows the Moon as seen from the Southern Hemisphere. Calculated in your browser.',
  },
};

const WAXING: MoonPhase[] = ['new', 'waxingCrescent', 'first', 'waxingGibbous'];

const pad = (value: number) => String(value).padStart(2, '0');
const dateField = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function MoonDisc({ fraction, waxing, label }: { fraction: number; waxing: boolean; label: string }) {
  return (
    <svg className="moon-disc" viewBox="-1 -1 102 102" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <circle cx="50" cy="50" r="50" />
      <path d={litPath(fraction, waxing)} />
    </svg>
  );
}

export function MoonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [now] = useState(() => new Date());
  const [text, setText] = useState(() => dateField(now));

  const [year, month, day] = text.split('-').map(Number);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(text) && year >= 1900 && year <= 2100;
  const start = valid ? new Date(year, month - 1, day) : now;
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const isToday = text === dateField(now);
  // Em outra data, vale o meio-dia.
  const moment = isToday ? now.getTime() : start.getTime() + 12 * 3_600_000;
  const phase = phaseOfDay(start.getTime(), end.getTime());
  const fraction = moonIllumination(moment);
  const upcoming = nextPhases(isToday ? now.getTime() : start.getTime() - 1, 8);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="moon-date">{t.date}</label>
      <input id="moon-date" type="date" min="1900-01-01" max="2100-12-31" value={text} onChange={(event) => setText(event.target.value)} />

      {!valid ? (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      ) : (
        <div className="result">
          <MoonDisc fraction={fraction} waxing={WAXING.includes(phase)} label={t.phases[phase]} />
          <p className="moon-now" role="status">
            <strong>{t.phases[phase]}</strong>
            {t.lit(`${Math.round(fraction * 100)}%`)}
          </p>

          <h5>{t.next}</h5>
          <ul className="moon-list">
            {upcoming.map((event) => (
              <li key={event.time}>
                <MoonDisc
                  fraction={event.phase === 'new' ? 0 : event.phase === 'full' ? 1 : 0.5}
                  waxing={event.phase === 'first'}
                  label=""
                />
                <strong>{t.phases[event.phase]}</strong>
                <span>
                  {new Date(event.time).toLocaleString(t.locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
