import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CronToTextForm } from './CronToTextForm';

describe('CronToTextForm', () => {
  it('explains a valid cron expression in Portuguese', async () => {
    const user = userEvent.setup();
    render(<CronToTextForm />);

    fireEvent.change(screen.getByLabelText('Expressão cron'), { target: { value: '*/15 * * * *' } });
    await user.click(screen.getByRole('button', { name: 'Explicar' }));

    expect(await screen.findByText('A cada 15 minutos')).toBeInTheDocument();
  });

  it('shows a friendly error for an invalid expression', async () => {
    const user = userEvent.setup();
    render(<CronToTextForm />);

    fireEvent.change(screen.getByLabelText('Expressão cron'), { target: { value: '* * * *' } });
    await user.click(screen.getByRole('button', { name: 'Explicar' }));

    expect(await screen.findByText(/5 parts/)).toBeInTheDocument();
  });
});
