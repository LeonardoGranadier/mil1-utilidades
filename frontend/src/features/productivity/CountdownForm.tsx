import { useEffect, useRef, useState } from 'react';
import { formatDuration } from '../../utils/formatDuration';
import './productivity-shared.css';

type Phase = 'idle' | 'running' | 'paused' | 'done';

export function CountdownForm() {
  const [minutes, setMinutes] = useState('5');
  const [remainingMs, setRemainingMs] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const endRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;

    endRef.current = Date.now() + remainingMs;
    const intervalId = setInterval(() => {
      const msLeft = (endRef.current ?? Date.now()) - Date.now();
      if (msLeft <= 0) {
        setRemainingMs(0);
        setPhase('done');
        return;
      }
      setRemainingMs(msLeft);
    }, 250);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reinicia o intervalo quando `phase` muda, não a cada tick de `remainingMs`.
  }, [phase]);

  function handleStart() {
    const numMinutes = Number(minutes);
    if (!minutes.trim() || Number.isNaN(numMinutes) || numMinutes <= 0) return;
    setRemainingMs(numMinutes * 60_000);
    setPhase('running');
  }

  function handleReset() {
    setPhase('idle');
    setRemainingMs(0);
  }

  const isConfiguring = phase === 'idle' || phase === 'done';

  return (
    <section className="productivity-form">
      <h3>Contagem regressiva</h3>

      {isConfiguring && (
        <>
          <label htmlFor="countdown-minutes">Minutos</label>
          <input
            id="countdown-minutes"
            type="text"
            inputMode="decimal"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </>
      )}

      <p className="timer-display">{formatDuration(remainingMs / 1000)}</p>

      {phase === 'done' && <p className="error">Tempo esgotado!</p>}

      <div className="productivity-actions">
        {isConfiguring && (
          <button type="button" onClick={handleStart}>
            Iniciar
          </button>
        )}
        {phase === 'running' && (
          <button type="button" onClick={() => setPhase('paused')}>
            Pausar
          </button>
        )}
        {phase === 'paused' && (
          <button type="button" onClick={() => setPhase('running')}>
            Continuar
          </button>
        )}
        {(phase === 'paused' || phase === 'running' || phase === 'done') && (
          <button type="button" onClick={handleReset}>
            Cancelar
          </button>
        )}
      </div>

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
