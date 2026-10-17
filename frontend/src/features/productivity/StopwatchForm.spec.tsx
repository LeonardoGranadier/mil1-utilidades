import { act, fireEvent, render, screen } from '@testing-library/react';
import { StopwatchForm } from './StopwatchForm';
import { LanguageProvider } from '../../context/LanguageProvider';

// `fireEvent.click` (não `userEvent.click`) com fake timers: o
// `userEvent` simula delays internos com timers reais por padrão, o que
// trava (deadlock) quando os timers globais estão congelados — `fireEvent`
// dispara o evento sincronamente, sem depender de nenhum timer.
describe('StopwatchForm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts at 00:00 and counts up while running', async () => {
    render(<StopwatchForm />);

    expect(screen.getByText('00:00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4000);
    });

    expect(screen.getByText('00:04')).toBeInTheDocument();
  });

  it('stops counting when paused', async () => {
    render(<StopwatchForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });

    expect(screen.getByText('00:02')).toBeInTheDocument();
  });

  it('resets to 00:00', async () => {
    render(<StopwatchForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zerar' }));

    expect(screen.getByText('00:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zerar' })).toBeDisabled();
  });
});

describe('StopwatchForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the heading and buttons in English', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <StopwatchForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Stopwatch' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByText(/Runs entirely in your browser/)).toBeInTheDocument();
  });
});
