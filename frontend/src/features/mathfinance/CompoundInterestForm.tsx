import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateCompoundInterest, type CompoundInterestResult } from '../../utils/compoundInterest';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './mathfinance-shared.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Juros compostos',
    principal: 'Valor inicial (R$)',
    rate: 'Taxa por período (%)',
    periods: 'Número de períodos',
    deposit: 'Depósito por período (R$, opcional)',
    calculate: 'Calcular',
    error: 'Preencha os três campos com números válidos.',
    depositError: 'O depósito precisa ser um número maior ou igual a zero.',
    invested: 'Total que saiu do seu bolso',
    interest: 'Juros',
    total: 'Total',
    hint: 'A taxa, o número de períodos e o depósito precisam usar a mesma unidade de tempo (ex.: taxa mensal, prazo em meses e depósito todo mês). Os depósitos contam no fim de cada período. Roda inteiro no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Compound interest',
    principal: 'Initial amount (R$)',
    rate: 'Rate per period (%)',
    periods: 'Number of periods',
    deposit: 'Deposit per period (R$, optional)',
    calculate: 'Calculate',
    error: 'Fill in the three fields with valid numbers.',
    depositError: 'The deposit must be a number, zero or more.',
    invested: 'Total you put in',
    interest: 'Interest',
    total: 'Total',
    hint: 'The rate, the number of periods and the deposit must use the same unit of time (e.g. monthly rate, months and a deposit every month). Deposits count at the end of each period. Runs entirely in your browser.',
  },
};

type Field = 'principal' | 'rate' | 'periods' | 'deposit';

export function CompoundInterestForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [values, setValues] = useState<Record<Field, string>>({ principal: '', rate: '', periods: '', deposit: '' });
  const [result, setResult] = useState<(CompoundInterestResult & { hasDeposit: boolean }) | null>(null);
  const [error, setError] = useState<'error' | 'depositError' | null>(null);

  function handleCalculate() {
    const [principal, rate, periods] = [values.principal, values.rate, values.periods].map(parseNumberInput);
    const deposit = values.deposit.trim() === '' ? 0 : parseNumberInput(values.deposit);
    // Campo vazio também vira NaN.
    const problem = [principal, rate, periods].some(Number.isNaN) ? 'error' : !(deposit >= 0) ? 'depositError' : null;
    setError(problem);
    setResult(problem ? null : { ...calculateCompoundInterest(principal, rate, periods, deposit), hasDeposit: deposit > 0 });
  }

  const money = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const field = (name: Field) => (
    <div>
      <label htmlFor={`compound-interest-${name}`}>{t[name]}</label>
      <input
        id={`compound-interest-${name}`}
        type="text"
        inputMode="decimal"
        value={values[name]}
        onChange={(event) => setValues({ ...values, [name]: event.target.value })}
      />
    </div>
  );

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <div className="mathfinance-row">
        {field('principal')}
        {field('deposit')}
      </div>
      <div className="mathfinance-row">
        {field('rate')}
        {field('periods')}
      </div>

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          {t.calculate}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {t[error]}
        </p>
      )}

      {result && (
        <div className="result">
          {result.hasDeposit && (
            <p>
              {t.invested}: <strong>{money(result.invested)}</strong>
            </p>
          )}
          <p>
            {t.interest}: <strong>{money(result.interest)}</strong>
          </p>
          <p>
            {t.total}: <strong>{money(result.total)}</strong>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
