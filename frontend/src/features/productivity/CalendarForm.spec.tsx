import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarForm } from './CalendarForm';

describe('CalendarForm', () => {
  it('shows the current month/year and weekday headers', () => {
    render(<CalendarForm />);

    const now = new Date();
    const expectedLabel = now
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      .replace(/^./, (char) => char.toUpperCase());
    expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    expect(screen.getByText('Dom')).toBeInTheDocument();
    expect(screen.getByText('Sáb')).toBeInTheDocument();
  });

  it('navigates to the next and previous month', async () => {
    const user = userEvent.setup();
    render(<CalendarForm />);

    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const nextLabel = next
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      .replace(/^./, (char) => char.toUpperCase());

    await user.click(screen.getByRole('button', { name: 'Próximo mês' }));
    expect(screen.getByText(nextLabel)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mês anterior' }));
    const currentLabel = now
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      .replace(/^./, (char) => char.toUpperCase());
    expect(screen.getByText(currentLabel)).toBeInTheDocument();
  });

  it('returns to the current month after navigating away, via "Hoje"', async () => {
    const user = userEvent.setup();
    render(<CalendarForm />);

    const now = new Date();
    const currentLabel = now
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      .replace(/^./, (char) => char.toUpperCase());

    await user.click(screen.getByRole('button', { name: 'Próximo mês' }));
    await user.click(screen.getByRole('button', { name: 'Próximo mês' }));
    await user.click(screen.getByRole('button', { name: 'Hoje' }));

    expect(screen.getByText(currentLabel)).toBeInTheDocument();
  });
});
