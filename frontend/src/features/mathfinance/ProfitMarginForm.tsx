import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateMarginAndMarkup, priceFromMargin, priceFromMarkup } from '../../utils/profitMargin';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'from-cost-price' | 'price-from-margin' | 'price-from-markup';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Margem de lucro e markup',
    question: 'O que você quer calcular?',
    fromCostPrice: 'Margem e markup a partir de custo e preço',
    fromMargin: 'Preço de venda a partir do custo e uma margem-alvo (% sobre o preço)',
    fromMarkup: 'Preço de venda a partir do custo e um markup-alvo (% sobre o custo)',
    cost: 'Custo (R$)',
    price: 'Preço de venda (R$)',
    targetMargin: 'Margem-alvo (%)',
    targetMarkup: 'Markup-alvo (%)',
    calculate: 'Calcular',
    error: 'Preencha os dois campos com números válidos.',
    positive: 'O custo e o preço de venda devem ser maiores que zero.',
    marginError: 'Margem sobre o preço não pode ser 100% ou mais (não existe preço que resolva isso).',
    marginResult: 'Margem (sobre o preço)',
    markupResult: 'Markup (sobre o custo)',
    priceResult: 'Preço de venda',
    hint: 'Margem é sobre o preço de venda; markup é sobre o custo — os dois são frequentemente confundidos. Roda inteiro no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Profit margin and markup',
    question: 'What do you want to calculate?',
    fromCostPrice: 'Margin and markup from cost and price',
    fromMargin: 'Selling price from the cost and a target margin (% of the price)',
    fromMarkup: 'Selling price from the cost and a target markup (% of the cost)',
    cost: 'Cost (R$)',
    price: 'Selling price (R$)',
    targetMargin: 'Target margin (%)',
    targetMarkup: 'Target markup (%)',
    calculate: 'Calculate',
    error: 'Fill in both fields with valid numbers.',
    positive: 'The cost and the selling price must be greater than zero.',
    marginError: 'A margin on the price cannot be 100% or more (no price would give that margin).',
    marginResult: 'Margin (on the price)',
    markupResult: 'Markup (on the cost)',
    priceResult: 'Selling price',
    hint: 'Margin is a percentage of the selling price; markup is a percentage of the cost. The two are often confused. Runs entirely in your browser.',
  },
};

export function ProfitMarginForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('from-cost-price');
  const [cost, setCost] = useState('');
  const [secondValue, setSecondValue] = useState('');
  const [error, setError] = useState('');
  const formatCurrency = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const formatPercent = (value: number) => `${value.toLocaleString(t.locale, { maximumFractionDigits: 2 })}%`;
  const [marginMarkup, setMarginMarkup] = useState<{ marginPercent: number; markupPercent: number } | null>(null);
  const [price, setPrice] = useState<number | null>(null);

  function handleCalculate() {
    const numCost = parseNumberInput(cost);
    const numSecond = parseNumberInput(secondValue);
    if (cost.trim() === '' || secondValue.trim() === '' || Number.isNaN(numCost) || Number.isNaN(numSecond)) {
      setError(t.error);
      setMarginMarkup(null);
      setPrice(null);
      return;
    }

    if (numCost <= 0 || (mode === 'from-cost-price' && numSecond <= 0)) {
      setError(t.positive);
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
      setError(t.marginError);
      setPrice(null);
      setMarginMarkup(null);
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <label htmlFor="profit-mode">{t.question}</label>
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
        <option value="from-cost-price">{t.fromCostPrice}</option>
        <option value="price-from-margin">{t.fromMargin}</option>
        <option value="price-from-markup">{t.fromMarkup}</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="profit-cost">{t.cost}</label>
          <input id="profit-cost" type="text" inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} />
        </div>
        <div>
          <label htmlFor="profit-second">
            {mode === 'from-cost-price' ? t.price : mode === 'price-from-margin' ? t.targetMargin : t.targetMarkup}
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
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {marginMarkup && (
        <div className="result">
          <p>
            {t.marginResult}: <strong>{formatPercent(marginMarkup.marginPercent)}</strong>
          </p>
          <p>
            {t.markupResult}: <strong>{formatPercent(marginMarkup.markupPercent)}</strong>
          </p>
        </div>
      )}

      {price !== null && (
        <div className="result">
          <p>
            {t.priceResult}: <strong>{formatCurrency(price)}</strong>
          </p>
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
