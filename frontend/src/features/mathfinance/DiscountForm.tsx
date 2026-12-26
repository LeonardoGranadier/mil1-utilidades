import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateDiscountFromFinalPrice, calculateDiscountFromPercent, type DiscountResult } from '../../utils/discount';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'from-percent' | 'from-final-price';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Calculadora de desconto',
    mode: 'Você sabe...',
    fromPercent: 'O preço original e a % de desconto',
    fromFinal: 'O preço original e o preço final (com desconto)',
    original: 'Preço original (R$)',
    percent: 'Desconto (%)',
    final: 'Preço final (R$)',
    calculate: 'Calcular',
    error: 'Preencha os dois campos com números válidos.',
    priceError: 'O preço original deve ser maior que zero.',
    percentError: 'O desconto deve estar entre 0% e 100%.',
    finalError: 'O preço final deve estar entre zero e o preço original.',
    finalResult: 'Preço final',
    savings: 'Você economiza',
    discount: 'Desconto',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    locale: 'en-US',
    heading: 'Discount calculator',
    mode: 'You know...',
    fromPercent: 'The original price and the % discount',
    fromFinal: 'The original price and the final price (with the discount)',
    original: 'Original price (R$)',
    percent: 'Discount (%)',
    final: 'Final price (R$)',
    calculate: 'Calculate',
    error: 'Fill in both fields with valid numbers.',
    priceError: 'The original price must be greater than zero.',
    percentError: 'The discount must be from 0% to 100%.',
    finalError: 'The final price must be from zero to the original price.',
    finalResult: 'Final price',
    savings: 'You save',
    discount: 'Discount',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function DiscountForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('from-percent');
  const [originalPrice, setOriginalPrice] = useState('');
  const [secondValue, setSecondValue] = useState('');
  const [result, setResult] = useState<DiscountResult | null>(null);
  const [error, setError] = useState('');
  const formatCurrency = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });

  function handleCalculate() {
    const price = parseNumberInput(originalPrice);
    const second = parseNumberInput(secondValue);
    if (originalPrice.trim() === '' || secondValue.trim() === '' || Number.isNaN(price) || Number.isNaN(second)) {
      setError(t.error);
      setResult(null);
      return;
    }
    const problem =
      price <= 0
        ? t.priceError
        : mode === 'from-percent'
          ? second < 0 || second > 100
            ? t.percentError
            : null
          : second < 0 || second > price
            ? t.finalError
            : null;
    if (problem) {
      setError(problem);
      setResult(null);
      return;
    }
    setError('');
    setResult(mode === 'from-percent' ? calculateDiscountFromPercent(price, second) : calculateDiscountFromFinalPrice(price, second));
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <label htmlFor="discount-mode">{t.mode}</label>
      <select
        id="discount-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setResult(null);
          setError('');
        }}
      >
        <option value="from-percent">{t.fromPercent}</option>
        <option value="from-final-price">{t.fromFinal}</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="discount-original">{t.original}</label>
          <input
            id="discount-original"
            type="text"
            inputMode="decimal"
            value={originalPrice}
            onChange={(event) => setOriginalPrice(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="discount-second">{mode === 'from-percent' ? t.percent : t.final}</label>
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
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            {t.finalResult}: <strong>{formatCurrency(result.finalPrice)}</strong>
          </p>
          <p>
            {t.savings}: <strong>{formatCurrency(result.savings)}</strong>
          </p>
          <p>
            {t.discount}: <strong>{result.discountPercent.toLocaleString(t.locale, { maximumFractionDigits: 2 })}%</strong>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
