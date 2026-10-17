import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const { workMinutes, shortBreakMinutes, longBreakMinutes, cyclesBeforeLongBreak } = DEFAULT_POMODORO_CONFIG;

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073.
const TEXT = {
  pt: {
    phases: { work: 'Foco', shortBreak: 'Pausa curta', longBreak: 'Pausa longa' } satisfies Record<PomodoroPhase, string>,
    cycles: (count: number) => `${count} ciclo(s) completo(s)`,
    start: 'Iniciar',
    pause: 'Pausar',
    reset: 'Reiniciar',
    hint: `${workMinutes} min de foco, ${shortBreakMinutes} min de pausa curta — pausa longa de ${longBreakMinutes} min a cada ${cyclesBeforeLongBreak} ciclos. Roda inteiro no seu navegador.`,
  },
  en: {
    phases: { work: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' } satisfies Record<PomodoroPhase, string>,
    cycles: (count: number) => `${count} cycle(s) completed`,
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    hint: `${workMinutes} min of focus, ${shortBreakMinutes} min short break — a ${longBreakMinutes} min long break every ${cyclesBeforeLongBreak} cycles. Runs entirely in your browser.`,
  },
};

export function PomodoroForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        {t.phases[pomodoroState.phase]} · {t.cycles(pomodoroState.completedWorkCycles)}
      </p>
      <p className="timer-display">{formatDuration(remainingMs / 1000)}</p>

      <div className="productivity-actions">
        {!running ? (
          <button type="button" onClick={() => setRunning(true)}>
            {t.start}
          </button>
        ) : (
          <button type="button" onClick={() => setRunning(false)}>
            {t.pause}
          </button>
        )}
        <button type="button" onClick={handleReset}>
          {t.reset}
        </button>
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
