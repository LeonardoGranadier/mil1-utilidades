import { act, fireEvent, render, screen } from '@testing-library/react';
import { PomodoroForm } from './PomodoroForm';
import { LanguageProvider } from '../../context/LanguageProvider';

// `fireEvent` em todo lugar (não `userEvent`) — mesma razão de
// CountdownForm.spec.tsx: `userEvent` trava com `vi.useFakeTimers()`.
describe('PomodoroForm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts on the work phase with the full 25 minutes', () => {
    render(<PomodoroForm />);

    expect(screen.getByText(/Foco/)).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();
  });

  it('counts down while running', async () => {
    render(<PomodoroForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });

    expect(screen.getByText('24:00')).toBeInTheDocument();
  });

  it('switches to a short break after a full work phase', async () => {
    render(<PomodoroForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(25 * 60_000);
    });

    expect(screen.getByText(/Pausa curta/)).toBeInTheDocument();
    expect(screen.getByText('05:00')).toBeInTheDocument();
    expect(screen.getByText(/1 ciclo\(s\) completo\(s\)/)).toBeInTheDocument();
  });

  it('resets back to the initial work phase', async () => {
    render(<PomodoroForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));

    expect(screen.getByText(/Foco/)).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByText(/0 ciclo\(s\) completo\(s\)/)).toBeInTheDocument();
  });
});

describe('PomodoroForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the phase, cycles, buttons and hint in English', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <PomodoroForm />
      </LanguageProvider>,
    );

    expect(screen.getByText('Focus · 0 cycle(s) completed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(screen.getByText(/25 min of focus, 5 min short break/)).toBeInTheDocument();
  });
});
