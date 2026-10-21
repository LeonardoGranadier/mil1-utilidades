import { useState } from 'react';
import { calculateLoanAmortization } from '../../utils/loanAmortization';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function LoanAmortizationForm() {
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [installments, setInstallments] = useState('');
  const [result, setResult] = useState<{ installment: number; totalPaid: number; totalInterest: number } | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const numPrincipal = parseNumberInput(principal);
    const numRate = parseNumberInput(rate);
    const numInstallments = parseNumberInput(installments);

    if ([numPrincipal, numRate, numInstallments].some(Number.isNaN)) {
      setError('Preencha os três campos com números válidos.');
      setResult(null);
      return;
    }

    const calc = calculateLoanAmortization(numPrincipal, numRate, numInstallments);
    if (calc.ok) {
      setError('');
      setResult(calc);
    } else {
      setError(calc.error);
      setResult(null);
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>Financiamento/empréstimo (Tabela Price)</h3>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="loan-principal">Valor financiado (R$)</label>
          <input id="loan-principal" type="text" inputMode="decimal" value={principal} onChange={(event) => setPrincipal(event.target.value)} />
        </div>
        <div>
          <label htmlFor="loan-rate">Taxa de juros por parcela (%)</label>
          <input id="loan-rate" type="text" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="loan-installments">Número de parcelas</label>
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
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            Parcela fixa: <strong>{formatCurrency(result.installment)}</strong>
          </p>
          <p>
            Total pago: <strong>{formatCurrency(result.totalPaid)}</strong>
          </p>
          <p>
            Total de juros: <strong>{formatCurrency(result.totalInterest)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        Sistema de amortização francês (Tabela Price) — parcelas fixas, o mesmo usado na maioria dos financiamentos e
        empréstimos no Brasil. Roda inteiro no seu navegador.
      </p>
    </section>
  );
}
