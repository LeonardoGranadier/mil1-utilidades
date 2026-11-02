import { useState } from 'react';
import { cronToText } from '../../utils/cronToText';
import './devtools-shared.css';

export function CronToTextForm() {
  const [expression, setExpression] = useState('');
  const [text, setText] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState('');

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = cronToText(expression);
    if (result.ok) {
      setText(result.text);
      setWarnings(result.warnings);
      setError('');
    } else {
      setText('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>Cron → texto legível</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cron-expression" className="sr-only">
          Expressão cron
        </label>
        <input
          id="cron-expression"
          type="text"
          required
          placeholder="Ex.: 0 9 * * 1-5"
          value={expression}
          onChange={(event) => setExpression(event.target.value)}
        />

        <div className="devtools-actions">
          <button type="submit">Explicar</button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      {text && (
        <div className="result">
          <p>{text}</p>
          {warnings.map((warning) => (
            <p key={warning} className="devtools-warning">
              ⚠️ {warning}
            </p>
          ))}
        </div>
      )}

      <p className="hint">
        Roda inteiro no seu navegador — nada é enviado para nossos servidores. Formato padrão de 5 campos: minuto,
        hora, dia do mês, mês, dia da semana.
      </p>
    </section>
  );
}
