import { useState } from 'react';
import { getCalendarMonth, monthLabel } from '../../utils/calendarMonth';
import './CalendarForm.css';
import './productivity-shared.css';

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function CalendarForm() {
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
      <h3>Calendário</h3>

      <div className="calendar-nav">
        <h4>{monthLabel(year, month)}</h4>
        <div className="calendar-nav-buttons">
          <button type="button" onClick={goToPreviousMonth} aria-label="Mês anterior">
            ‹
          </button>
          <button type="button" onClick={goToToday}>
            Hoje
          </button>
          <button type="button" onClick={goToNextMonth} aria-label="Próximo mês">
            ›
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAY_LABELS.map((label) => (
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

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
