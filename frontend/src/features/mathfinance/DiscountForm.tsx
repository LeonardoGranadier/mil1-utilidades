import { useState } from 'react';
import { calculateDiscountFromFinalPrice, calculateDiscountFromPercent, type DiscountResult } from '../../utils/discount';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'from-percent' | 'from-final-price';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function DiscountForm() {
  const [mode, setMode] = useState<Mode>('from-percent');
  const [originalPrice, setOriginalPrice] = useState('');
  const [secondValue, setSecondValue] = useState('');
  const [result, setResult] = useState<DiscountResult | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const price = parseNumberInput(originalPrice);
    const second = parseNumberInput(secondValue);
    if (originalPrice.trim() === '' || secondValue.trim() === '' || Number.isNaN(price) || Number.isNaN(second)) {
      setError('Preencha os dois campos com números válidos.');
      setResult(null);
      return;
    }
    setError('');
    setResult(mode === 'from-percent' ? calculateDiscountFromPercent(price, second) : calculateDiscountFromFinalPrice(price, second));
  }

  return (
    <section className="mathfinance-form">
      <h3>Calculadora de desconto</h3>

      <label htmlFor="discount-mode">Você sabe...</label>
      <select
        id="discount-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setResult(null);
          setError('');
        }}
      >
        <option value="from-percent">O preço original e a % de desconto</option>
        <option value="from-final-price">O preço original e o preço final (com desconto)</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="discount-original">Preço original (R$)</label>
          <input
            id="discount-original"
            type="text"
            inputMode="decimal"
            value={originalPrice}
            onChange={(event) => setOriginalPrice(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="discount-second">{mode === 'from-percent' ? 'Desconto (%)' : 'Preço final (R$)'}</label>
          <input
            id="discount-second"
            type="text"
            inputMode="decimal"
            value={secondValue}
            onChange={(event) => setSecondValue(event.target.value)}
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
            Preço final: <strong>{formatCurrency(result.finalPrice)}</strong>
          </p>
          <p>
            Você economiza: <strong>{formatCurrency(result.savings)}</strong>
          </p>
          <p>
            Desconto: <strong>{result.discountPercent.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%</strong>
          </p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
