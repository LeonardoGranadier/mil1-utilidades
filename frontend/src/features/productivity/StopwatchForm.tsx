import { useEffect, useRef, useState } from 'react';
import { formatDuration } from '../../utils/formatDuration';
import './productivity-shared.css';

export function StopwatchForm() {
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
      <h3>Cronômetro</h3>

      <p className="timer-display">{formatDuration(elapsedMs / 1000)}</p>

      <div className="productivity-actions">
        {!running ? (
          <button type="button" onClick={() => setRunning(true)}>
            {elapsedMs > 0 ? 'Continuar' : 'Iniciar'}
          </button>
        ) : (
          <button type="button" onClick={() => setRunning(false)}>
            Pausar
          </button>
        )}
        <button type="button" onClick={handleReset} disabled={elapsedMs === 0 && !running}>
          Zerar
        </button>
      </div>

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
