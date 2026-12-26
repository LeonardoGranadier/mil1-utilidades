import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateLoanAmortization, type LoanError } from '../../utils/loanAmortization';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Financiamento/empréstimo (Tabela Price)',
    principal: 'Valor financiado (R$)',
    rate: 'Taxa de juros por parcela (%)',
    installments: 'Número de parcelas',
    calculate: 'Calcular',
    error: 'Preencha os três campos com números válidos.',
    errors: {
      principal: 'O valor financiado deve ser maior que zero.',
      installments: 'O número de parcelas deve ser um inteiro positivo.',
      rate: 'A taxa de juros não pode ser negativa.',
    } satisfies Record<LoanError, string>,
    installment: 'Parcela fixa',
    totalPaid: 'Total pago',
    totalInterest: 'Total de juros',
    hint: 'Sistema de amortização francês (Tabela Price) — parcelas fixas, o mesmo usado na maioria dos financiamentos e empréstimos no Brasil. Roda inteiro no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Financing/loan',
    principal: 'Amount financed (R$)',
    rate: 'Interest rate per installment (%)',
    installments: 'Number of installments',
    calculate: 'Calculate',
    error: 'Fill in the three fields with valid numbers.',
    errors: {
      principal: 'The amount financed must be greater than zero.',
      installments: 'The number of installments must be a positive whole number.',
      rate: 'The interest rate cannot be negative.',
    } satisfies Record<LoanError, string>,
    installment: 'Fixed installment',
    totalPaid: 'Total paid',
    totalInterest: 'Total interest',
    hint: 'French amortization system (known in Brazil as "Tabela Price"): fixed installments, used in many loans in Brazil. Runs entirely in your browser.',
  },
};

export function LoanAmortizationForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [installments, setInstallments] = useState('');
  const [result, setResult] = useState<{ installment: number; totalPaid: number; totalInterest: number } | null>(null);
  const [error, setError] = useState('');
  const formatCurrency = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });

  function handleCalculate() {
    const numPrincipal = parseNumberInput(principal);
    const numRate = parseNumberInput(rate);
    const numInstallments = parseNumberInput(installments);

    if ([numPrincipal, numRate, numInstallments].some(Number.isNaN)) {
      setError(t.error);
      setResult(null);
      return;
    }

    const calc = calculateLoanAmortization(numPrincipal, numRate, numInstallments);
    if (calc.ok) {
      setError('');
      setResult(calc);
    } else {
      setError(t.errors[calc.error]);
      setResult(null);
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="loan-principal">{t.principal}</label>
          <input id="loan-principal" type="text" inputMode="decimal" value={principal} onChange={(event) => setPrincipal(event.target.value)} />
        </div>
        <div>
          <label htmlFor="loan-rate">{t.rate}</label>
          <input id="loan-rate" type="text" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="loan-installments">{t.installments}</label>
          <input
            id="loan-installments"
            type="text"
            inputMode="numeric"
            value={installments}
            onChange={(event) => setInstallments(event.target.value)}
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
            {t.installment}: <strong>{formatCurrency(result.installment)}</strong>
          </p>
          <p>
            {t.totalPaid}: <strong>{formatCurrency(result.totalPaid)}</strong>
          </p>
          <p>
            {t.totalInterest}: <strong>{formatCurrency(result.totalInterest)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
