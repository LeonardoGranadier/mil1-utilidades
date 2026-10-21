import { useState } from 'react';
import { applyPercentChange, percentOf, whatPercentIs } from '../../utils/percentage';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'percent-of' | 'what-percent' | 'apply-change';

function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

export function PercentageForm() {
  const [mode, setMode] = useState<Mode>('percent-of');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [direction, setDirection] = useState<'increase' | 'decrease'>('increase');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const numA = parseNumberInput(a);
    const numB = parseNumberInput(b);
    if (a.trim() === '' || b.trim() === '' || Number.isNaN(numA) || Number.isNaN(numB)) {
      setError('Preencha os dois campos com números válidos.');
      setResult(null);
      return;
    }
    setError('');

    if (mode === 'percent-of') {
      setResult(`${formatNumber(numA)}% de ${formatNumber(numB)} = ${formatNumber(percentOf(numA, numB))}`);
    } else if (mode === 'what-percent') {
      if (numB === 0) {
        setError('Y não pode ser zero (seria uma divisão por zero).');
        setResult(null);
        return;
      }
      setResult(`${formatNumber(numA)} é ${formatNumber(whatPercentIs(numA, numB))}% de ${formatNumber(numB)}`);
    } else {
      const changed = applyPercentChange(numA, numB, direction);
      const verb = direction === 'increase' ? 'aumentado' : 'diminuído';
      setResult(`${formatNumber(numA)} ${verb} em ${formatNumber(numB)}% = ${formatNumber(changed)}`);
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>Calculadora de porcentagem</h3>

      <label htmlFor="percentage-mode">O que você quer calcular?</label>
      <select
        id="percentage-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setResult(null);
          setError('');
        }}
      >
        <option value="percent-of">Quanto é X% de Y</option>
        <option value="what-percent">X é que % de Y</option>
        <option value="apply-change">Aumentar/diminuir um valor em X%</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="percentage-a">{mode === 'apply-change' ? 'Valor' : 'X'}</label>
          <input id="percentage-a" type="text" inputMode="decimal" value={a} onChange={(event) => setA(event.target.value)} />
        </div>
        <div>
          <label htmlFor="percentage-b">{mode === 'apply-change' ? 'Porcentagem' : 'Y'}</label>
          <input id="percentage-b" type="text" inputMode="decimal" value={b} onChange={(event) => setB(event.target.value)} />
        </div>
      </div>

      {mode === 'apply-change' && (
        <>
          <label htmlFor="percentage-direction">Direção</label>
          <select id="percentage-direction" value={direction} onChange={(event) => setDirection(event.target.value as 'increase' | 'decrease')}>
            <option value="increase">Aumentar</option>
            <option value="decrease">Diminuir</option>
          </select>
        </>
      )}

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>{result}</p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
