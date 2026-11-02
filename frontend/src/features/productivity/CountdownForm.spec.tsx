import { act, fireEvent, render, screen } from '@testing-library/react';
import { CountdownForm } from './CountdownForm';
import { LanguageProvider } from '../../context/LanguageProvider';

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

  // ADR-088: com `Number()`, "1,5" virava NaN e o Iniciar não fazia nada,
  // sem mensagem nenhuma.
  it('accepts a Brazilian decimal ("1,5" = 1:30)', () => {
    render(<CountdownForm />);

    fireEvent.change(screen.getByLabelText('Minutos'), { target: { value: '1,5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));

    expect(screen.getByText('01:30')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeInTheDocument();
  });

  it.each(['abc', '0', '-2', '1e3'])('explains why "%s" does not start', (value) => {
    render(<CountdownForm />);

    fireEvent.change(screen.getByLabelText('Minutos'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));

    expect(screen.getByText('Digite um número de minutos maior que zero, como 5 ou 1,5.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pausar' })).not.toBeInTheDocument();
  });
});

describe('CountdownForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the label and buttons in English', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <CountdownForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Countdown timer' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Minutes'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });
});
