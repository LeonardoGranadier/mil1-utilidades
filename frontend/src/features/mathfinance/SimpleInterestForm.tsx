import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateSimpleInterest } from '../../utils/simpleInterest';
import type { InterestResult } from '../../utils/simpleInterest';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Juros simples',
    principal: 'Valor inicial (R$)',
    rate: 'Taxa por período (%)',
    periods: 'Número de períodos',
    calculate: 'Calcular',
    error: 'Preencha os três campos com números válidos.',
    interest: 'Juros',
    total: 'Total',
    hint: 'A taxa e o número de períodos precisam usar a mesma unidade de tempo (ex.: taxa mensal com prazo em meses). Roda inteiro no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Simple interest',
    principal: 'Initial amount (R$)',
    rate: 'Rate per period (%)',
    periods: 'Number of periods',
    calculate: 'Calculate',
    error: 'Fill in the three fields with valid numbers.',
    interest: 'Interest',
    total: 'Total',
    hint: 'The rate and the number of periods must use the same unit of time (e.g. a monthly rate and a term in months). Runs entirely in your browser.',
  },
};

export function SimpleInterestForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [periods, setPeriods] = useState('');
  const [result, setResult] = useState<InterestResult | null>(null);
  const [error, setError] = useState('');
  const formatCurrency = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });

  function handleCalculate() {
    const values = { principal: parseNumberInput(principal), rate: parseNumberInput(rate), periods: parseNumberInput(periods) };
    if ([principal, rate, periods].some((value) => value.trim() === '') || Object.values(values).some(Number.isNaN)) {
      setError(t.error);
      setResult(null);
      return;
    }
    setError('');
    setResult(calculateSimpleInterest(values.principal, values.rate, values.periods));
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="simple-interest-principal">{t.principal}</label>
          <input
            id="simple-interest-principal"
            type="text"
            inputMode="decimal"
            value={principal}
            onChange={(event) => setPrincipal(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="simple-interest-rate">{t.rate}</label>
          <input id="simple-interest-rate" type="text" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="simple-interest-periods">{t.periods}</label>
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
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            {t.interest}: <strong>{formatCurrency(result.interest)}</strong>
          </p>
          <p>
            {t.total}: <strong>{formatCurrency(result.total)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
