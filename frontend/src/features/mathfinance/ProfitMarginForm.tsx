import { useState } from 'react';
import { calculateMarginAndMarkup, priceFromMargin, priceFromMarkup } from '../../utils/profitMargin';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'from-cost-price' | 'price-from-margin' | 'price-from-markup';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatPercent(value: number): string {
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}

export function ProfitMarginForm() {
  const [mode, setMode] = useState<Mode>('from-cost-price');
  const [cost, setCost] = useState('');
  const [secondValue, setSecondValue] = useState('');
  const [error, setError] = useState('');
  const [marginMarkup, setMarginMarkup] = useState<{ marginPercent: number; markupPercent: number } | null>(null);
  const [price, setPrice] = useState<number | null>(null);

  function handleCalculate() {
    const numCost = parseNumberInput(cost);
    const numSecond = parseNumberInput(secondValue);
    if (cost.trim() === '' || secondValue.trim() === '' || Number.isNaN(numCost) || Number.isNaN(numSecond)) {
      setError('Preencha os dois campos com números válidos.');
      setMarginMarkup(null);
      setPrice(null);
      return;
    }

    if (mode === 'from-cost-price') {
      setError('');
      setMarginMarkup(calculateMarginAndMarkup(numCost, numSecond));
      setPrice(null);
      return;
    }

    const result = mode === 'price-from-margin' ? priceFromMargin(numCost, numSecond) : priceFromMarkup(numCost, numSecond);
    if (result.ok) {
      setError('');
      setPrice(result.price);
      setMarginMarkup(null);
    } else {
      setError(result.error);
      setPrice(null);
      setMarginMarkup(null);
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>Margem de lucro e markup</h3>

      <label htmlFor="profit-mode">O que você quer calcular?</label>
      <select
        id="profit-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setError('');
          setMarginMarkup(null);
          setPrice(null);
        }}
      >
        <option value="from-cost-price">Margem e markup a partir de custo e preço</option>
        <option value="price-from-margin">Preço de venda a partir do custo e uma margem-alvo (% sobre o preço)</option>
        <option value="price-from-markup">Preço de venda a partir do custo e um markup-alvo (% sobre o custo)</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="profit-cost">Custo (R$)</label>
          <input id="profit-cost" type="text" inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} />
        </div>
        <div>
          <label htmlFor="profit-second">
            {mode === 'from-cost-price' ? 'Preço de venda (R$)' : mode === 'price-from-margin' ? 'Margem-alvo (%)' : 'Markup-alvo (%)'}
          </label>
          <input
            id="profit-second"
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

      {marginMarkup && (
        <div className="result">
          <p>
            Margem (sobre o preço): <strong>{formatPercent(marginMarkup.marginPercent)}</strong>
          </p>
          <p>
            Markup (sobre o custo): <strong>{formatPercent(marginMarkup.markupPercent)}</strong>
          </p>
        </div>
      )}

      {price !== null && (
        <div className="result">
          <p>
            Preço de venda: <strong>{formatCurrency(price)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        Margem é sobre o preço de venda; markup é sobre o custo — os dois são frequentemente confundidos. Roda inteiro no seu
        navegador.
      </p>
    </section>
  );
}
