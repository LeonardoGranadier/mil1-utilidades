import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCalendarMonth, monthLabel } from '../../utils/calendarMonth';
import './CalendarForm.css';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073. `locale` vai para `monthLabel` (nome do
// mês, regra de números/datas do ADR-073); a semana começa no domingo nos
// dois idiomas.
const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Calendário',
    weekdays: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    previousMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    today: 'Hoje',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    locale: 'en-US',
    heading: 'Calendar',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    today: 'Today',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

export function CalendarForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const days = getCalendarMonth(year, month, today);

  function goToPreviousMonth() {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
  }

  function goToNextMonth() {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
  }

  function goToToday() {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  }

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>

      <div className="calendar-nav">
        <h4>{monthLabel(year, month, t.locale)}</h4>
        <div className="calendar-nav-buttons">
          <button type="button" onClick={goToPreviousMonth} aria-label={t.previousMonth}>
            ‹
          </button>
          <button type="button" onClick={goToToday}>
            {t.today}
          </button>
          <button type="button" onClick={goToNextMonth} aria-label={t.nextMonth}>
            ›
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {t.weekdays.map((label) => (
          <span key={label} className="calendar-weekday">
            {label}
          </span>
        ))}
        {days.map((calendarDay) => (
          <span
            key={calendarDay.date.toISOString()}
            className={[
              'calendar-day',
              !calendarDay.isCurrentMonth && 'calendar-day-outside',
              calendarDay.isToday && 'calendar-day-today',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {calendarDay.day}
          </span>
        ))}
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
