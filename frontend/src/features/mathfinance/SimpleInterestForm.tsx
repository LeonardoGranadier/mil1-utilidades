import { useState } from 'react';
import { calculateSimpleInterest } from '../../utils/simpleInterest';
import type { InterestResult } from '../../utils/simpleInterest';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function SimpleInterestForm() {
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [periods, setPeriods] = useState('');
  const [result, setResult] = useState<InterestResult | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const values = { principal: parseNumberInput(principal), rate: parseNumberInput(rate), periods: parseNumberInput(periods) };
    if ([principal, rate, periods].some((value) => value.trim() === '') || Object.values(values).some(Number.isNaN)) {
      setError('Preencha os três campos com números válidos.');
      setResult(null);
      return;
    }
    setError('');
    setResult(calculateSimpleInterest(values.principal, values.rate, values.periods));
  }

  return (
    <section className="mathfinance-form">
      <h3>Juros simples</h3>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="simple-interest-principal">Valor inicial (R$)</label>
          <input
            id="simple-interest-principal"
            type="text"
            inputMode="decimal"
            value={principal}
            onChange={(event) => setPrincipal(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="simple-interest-rate">Taxa por período (%)</label>
          <input id="simple-interest-rate" type="text" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="simple-interest-periods">Número de períodos</label>
          <input
            id="simple-interest-periods"
            type="text"
            inputMode="decimal"
            value={periods}
            onChange={(event) => setPeriods(event.target.value)}
          />
        </div>
      </div>

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            Juros: <strong>{formatCurrency(result.interest)}</strong>
          </p>
          <p>
            Total: <strong>{formatCurrency(result.total)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        A taxa e o número de períodos precisam usar a mesma unidade de tempo (ex.: taxa mensal com prazo em meses). Roda inteiro
        no seu navegador.
      </p>
    </section>
  );
}
