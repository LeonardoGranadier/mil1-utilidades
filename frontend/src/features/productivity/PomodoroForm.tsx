import { useEffect, useRef, useState } from 'react';
import { formatDuration } from '../../utils/formatDuration';
import {
  DEFAULT_POMODORO_CONFIG,
  INITIAL_POMODORO_STATE,
  nextPomodoroPhase,
  pomodoroPhaseSeconds,
  type PomodoroPhase,
  type PomodoroState,
} from '../../utils/pomodoro';
import './productivity-shared.css';

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  work: 'Foco',
  shortBreak: 'Pausa curta',
  longBreak: 'Pausa longa',
};

export function PomodoroForm() {
  const [pomodoroState, setPomodoroState] = useState<PomodoroState>(INITIAL_POMODORO_STATE);
  const [remainingMs, setRemainingMs] = useState(pomodoroPhaseSeconds('work', DEFAULT_POMODORO_CONFIG) * 1000);
  const [running, setRunning] = useState(false);
  const endRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;

    endRef.current = Date.now() + remainingMs;
    const intervalId = setInterval(() => {
      const msLeft = (endRef.current ?? Date.now()) - Date.now();
      if (msLeft <= 0) {
        const next = nextPomodoroPhase(pomodoroState, DEFAULT_POMODORO_CONFIG);
        setPomodoroState(next);
        setRemainingMs(pomodoroPhaseSeconds(next.phase, DEFAULT_POMODORO_CONFIG) * 1000);
        return;
      }
      setRemainingMs(msLeft);
    }, 250);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reinicia só quando `running`/`pomodoroState` mudam, não a cada tick de `remainingMs`.
  }, [running, pomodoroState]);

  function handleReset() {
    setRunning(false);
    setPomodoroState(INITIAL_POMODORO_STATE);
    setRemainingMs(pomodoroPhaseSeconds('work', DEFAULT_POMODORO_CONFIG) * 1000);
  }

  return (
    <section className="productivity-form">
      <h3>Pomodoro</h3>

      <p className="timer-phase">
        {PHASE_LABELS[pomodoroState.phase]} · {pomodoroState.completedWorkCycles} ciclo(s) completo(s)
      </p>
      <p className="timer-display">{formatDuration(remainingMs / 1000)}</p>

      <div className="productivity-actions">
        {!running ? (
          <button type="button" onClick={() => setRunning(true)}>
            Iniciar
          </button>
        ) : (
          <button type="button" onClick={() => setRunning(false)}>
            Pausar
          </button>
        )}
        <button type="button" onClick={handleReset}>
          Reiniciar
        </button>
      </div>

      <p className="hint">
        {DEFAULT_POMODORO_CONFIG.workMinutes} min de foco, {DEFAULT_POMODORO_CONFIG.shortBreakMinutes} min de pausa curta —
        pausa longa de {DEFAULT_POMODORO_CONFIG.longBreakMinutes} min a cada {DEFAULT_POMODORO_CONFIG.cyclesBeforeLongBreak}{' '}
        ciclos. Roda inteiro no seu navegador.
      </p>
    </section>
  );
}
