import { useState } from 'react';
import { dateDifference, type DateDifference } from '../../utils/dateDifference';
import './productivity-shared.css';

export function DateDifferenceForm() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState<DateDifference | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const calc = dateDifference(start, end);
    if (calc.ok) {
      setError('');
      setResult(calc.diff);
    } else {
      setError(calc.error);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>Diferença entre datas</h3>

      <div className="productivity-row">
        <div>
          <label htmlFor="date-diff-start">Data inicial</label>
          <input id="date-diff-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div>
          <label htmlFor="date-diff-end">Data final</label>
          <input id="date-diff-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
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
            <strong>
              {result.years} ano(s), {result.months} mês(es) e {result.days} dia(s)
            </strong>
          </p>
          <p>Total: {result.totalDays} dias corridos</p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
