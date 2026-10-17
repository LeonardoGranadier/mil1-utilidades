export interface CalendarDay {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function isSameDate(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Monta a grade de um mês (semanas começando no domingo, padrão comum
 * no Brasil) — inclui dias do mês anterior/seguinte só o suficiente pra
 * completar semanas inteiras (múltiplo de 7), sem preencher até sempre
 * ter 6 linhas quando o mês cabe em menos. `today` é injetável (não
 * `new Date()` direto) pra manter a função pura e testável. */
export function getCalendarMonth(year: number, month: number, today: Date = new Date()): CalendarDay[] {
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();

  const days: CalendarDay[] = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = daysInPreviousMonth - i;
    const date = new Date(year, month - 1, day);
    days.push({ date, day, isCurrentMonth: false, isToday: isSameDate(date, today) });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    days.push({ date, day, isCurrentMonth: true, isToday: isSameDate(date, today) });
  }

  while (days.length % 7 !== 0) {
    const previousDate = days[days.length - 1].date;
    const date = new Date(previousDate);
    date.setDate(previousDate.getDate() + 1);
    days.push({ date, day: date.getDate(), isCurrentMonth: false, isToday: isSameDate(date, today) });
  }

  return days;
}

export function monthLabel(year: number, month: number, locale = 'pt-BR'): string {
  const label = new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
