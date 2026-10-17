import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { formatDuration } from '../../utils/formatDuration';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073.
const TEXT = {
  pt: {
    heading: 'Cronômetro',
    start: 'Iniciar',
    resume: 'Continuar',
    pause: 'Pausar',
    reset: 'Zerar',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Stopwatch',
    start: 'Start',
    resume: 'Resume',
    pause: 'Pause',
    reset: 'Reset',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

export function StopwatchForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;

    startRef.current = Date.now() - elapsedMs;
    const intervalId = setInterval(() => {
      setElapsedMs(Date.now() - (startRef.current ?? Date.now()));
    }, 250);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reinicia o intervalo quando `running` muda, não a cada tick de `elapsedMs`.
  }, [running]);

  function handleReset() {
    setRunning(false);
    setElapsedMs(0);
  }

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>

      <p className="timer-display">{formatDuration(elapsedMs / 1000)}</p>

      <div className="productivity-actions">
        {!running ? (
          <button type="button" onClick={() => setRunning(true)}>
            {elapsedMs > 0 ? t.resume : t.start}
          </button>
        ) : (
          <button type="button" onClick={() => setRunning(false)}>
            {t.pause}
          </button>
        )}
        <button type="button" onClick={handleReset} disabled={elapsedMs === 0 && !running}>
          {t.reset}
        </button>
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
