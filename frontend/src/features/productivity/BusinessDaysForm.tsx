import { useState } from 'react';
import { countBusinessDays } from '../../utils/businessDays';
import './productivity-shared.css';

export function BusinessDaysForm() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState<{ businessDays: number; weekendDays: number } | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const calc = countBusinessDays(start, end);
    if (calc.ok) {
      setError('');
      setResult(calc);
    } else {
      setError(calc.error);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>Dias úteis entre datas</h3>

      <div className="productivity-row">
        <div>
          <label htmlFor="business-days-start">Data inicial</label>
          <input id="business-days-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div>
          <label htmlFor="business-days-end">Data final</label>
          <input id="business-days-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleCalculate} disabled={!start || !end}>
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            Dias úteis: <strong>{result.businessDays}</strong>
          </p>
          <p>Fins de semana: {result.weekendDays}</p>
        </div>
      )}

      <p className="hint">
        Conta segunda a sexta entre as duas datas (inclusive) — <strong>não considera feriados</strong>. Roda inteiro no seu
        navegador.
      </p>
    </section>
  );
}
