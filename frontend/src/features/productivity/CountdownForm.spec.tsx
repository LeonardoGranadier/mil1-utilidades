import { act, fireEvent, render, screen } from '@testing-library/react';
import { CountdownForm } from './CountdownForm';

// `fireEvent` (não `userEvent`) em todo lugar aqui: `userEvent` agenda seus
// próprios delays internos via timer real, o que trava (deadlock) com
// `vi.useFakeTimers()` ativo — mesmo com `delay: null`. `fireEvent` não
// depende de timer nenhum.
describe('CountdownForm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down from the configured minutes', async () => {
    render(<CountdownForm />);

    fireEvent.change(screen.getByLabelText('Minutos'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));

    expect(screen.getByText('01:00')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(screen.getByText('00:30')).toBeInTheDocument();
  });

  it('shows "Tempo esgotado!" when it reaches zero', async () => {
    render(<CountdownForm />);

    fireEvent.change(screen.getByLabelText('Minutos'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });

    expect(screen.getByText('Tempo esgotado!')).toBeInTheDocument();
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('pauses and resumes without losing the remaining time', async () => {
    render(<CountdownForm />);

    fireEvent.change(screen.getByLabelText('Minutos'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });

    expect(screen.getByText('00:40')).toBeInTheDocument();
  });

  it('cancels back to the configuration screen', () => {
    render(<CountdownForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.getByLabelText('Minutos')).toBeInTheDocument();
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });
});
