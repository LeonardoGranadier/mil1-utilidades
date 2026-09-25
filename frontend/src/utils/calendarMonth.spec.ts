import { getCalendarMonth, monthLabel } from './calendarMonth';

describe('getCalendarMonth', () => {
  // Setembro de 2026 começa numa terça-feira (getDay() === 2) e tem 30 dias —
  // grade fica com 2 dias de agosto (líder) + 30 de setembro + 3 de outubro
  // (rodapé), completando 5 semanas (35 células), sem forçar uma 6ª semana
  // vazia.
  it('pads the leading days from the previous month up to the first weekday', () => {
    const days = getCalendarMonth(2026, 8);
    expect(days[0]).toMatchObject({ day: 30, isCurrentMonth: false });
    expect(days[1]).toMatchObject({ day: 31, isCurrentMonth: false });
    expect(days[0].date.getMonth()).toBe(7); // agosto
  });

  it('includes every day of the target month, marked as current', () => {
    const days = getCalendarMonth(2026, 8);
    const septemberDays = days.filter((d) => d.isCurrentMonth);
    expect(septemberDays).toHaveLength(30);
    expect(septemberDays[0].day).toBe(1);
    expect(septemberDays[29].day).toBe(30);
  });

  it('pads trailing days only up to a full week, not always 6 rows', () => {
    const days = getCalendarMonth(2026, 8);
    expect(days).toHaveLength(35); // 5 semanas, não 6
    expect(days[days.length - 1]).toMatchObject({ day: 3, isCurrentMonth: false });
    expect(days[days.length - 1].date.getMonth()).toBe(9); // outubro
  });

  it('marks the injected "today" date, even outside the target month', () => {
    const today = new Date(2026, 7, 30); // 30 de agosto, dia líder desta grade
    const days = getCalendarMonth(2026, 8, today);
    expect(days[0].isToday).toBe(true);
    expect(days[1].isToday).toBe(false);
  });
});

describe('monthLabel', () => {
  it('formats and capitalizes the month/year in Portuguese', () => {
    expect(monthLabel(2026, 8)).toBe('Setembro de 2026');
  });
});
