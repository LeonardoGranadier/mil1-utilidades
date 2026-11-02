import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { formatDuration } from '../../utils/formatDuration';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073.
const TEXT = {
  pt: {
    heading: 'Contagem regressiva',
    minutes: 'Minutos',
    timeUp: 'Tempo esgotado!',
    invalidMinutes: 'Digite um número de minutos maior que zero, como 5 ou 1,5.',
    start: 'Iniciar',
    pause: 'Pausar',
    resume: 'Continuar',
    cancel: 'Cancelar',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Countdown timer',
    minutes: 'Minutes',
    timeUp: "Time's up!",
    invalidMinutes: 'Enter a number of minutes greater than zero, like 5 or 1.5.',
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    cancel: 'Cancel',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

type Phase = 'idle' | 'running' | 'paused' | 'done';

export function CountdownForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [minutes, setMinutes] = useState('5');
  const [remainingMs, setRemainingMs] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState('');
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
    // `parseNumberInput` (ADR-080) e não `Number()`: "1,5" é um minuto e
    // meio. Antes, o botão simplesmente não fazia nada (ADR-088).
    const numMinutes = parseNumberInput(minutes);
    if (Number.isNaN(numMinutes) || numMinutes <= 0) {
      setError(t.invalidMinutes);
      return;
    }
    setError('');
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
      <h3>{t.heading}</h3>

      {isConfiguring && (
        <>
          <label htmlFor="countdown-minutes">{t.minutes}</label>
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

      {error && isConfiguring && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {phase === 'done' && <p className="error">{t.timeUp}</p>}

      <div className="productivity-actions">
        {isConfiguring && (
          <button type="button" onClick={handleStart}>
            {t.start}
          </button>
        )}
        {phase === 'running' && (
          <button type="button" onClick={() => setPhase('paused')}>
            {t.pause}
          </button>
        )}
        {phase === 'paused' && (
          <button type="button" onClick={() => setPhase('running')}>
            {t.resume}
          </button>
        )}
        {(phase === 'paused' || phase === 'running' || phase === 'done') && (
          <button type="button" onClick={handleReset}>
            {t.cancel}
          </button>
        )}
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
