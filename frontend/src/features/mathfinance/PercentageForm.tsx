import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { applyPercentChange, percentOf, whatPercentIs } from '../../utils/percentage';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

type Mode = 'percent-of' | 'what-percent' | 'apply-change';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Calculadora de porcentagem',
    question: 'O que você quer calcular?',
    percentOf: 'Quanto é X% de Y',
    whatPercent: 'X é que % de Y',
    applyChange: 'Aumentar/diminuir um valor em X%',
    value: 'Valor',
    percentage: 'Porcentagem',
    direction: 'Direção',
    increase: 'Aumentar',
    decrease: 'Diminuir',
    calculate: 'Calcular',
    error: 'Preencha os dois campos com números válidos.',
    zero: 'Y não pode ser zero (seria uma divisão por zero).',
    percentOfResult: (x: string, y: string, result: string) => `${x}% de ${y} = ${result}`,
    whatPercentResult: (x: string, result: string, y: string) => `${x} é ${result}% de ${y}`,
    increased: (value: string, percent: string, result: string) => `${value} aumentado em ${percent}% = ${result}`,
    decreased: (value: string, percent: string, result: string) => `${value} diminuído em ${percent}% = ${result}`,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    locale: 'en-US',
    heading: 'Percentage calculator',
    question: 'What do you want to calculate?',
    percentOf: 'What is X% of Y',
    whatPercent: 'X is what % of Y',
    applyChange: 'Increase/decrease a value by X%',
    value: 'Value',
    percentage: 'Percentage',
    direction: 'Direction',
    increase: 'Increase',
    decrease: 'Decrease',
    calculate: 'Calculate',
    error: 'Fill in both fields with valid numbers.',
    zero: 'Y cannot be zero (it would be a division by zero).',
    percentOfResult: (x: string, y: string, result: string) => `${x}% of ${y} = ${result}`,
    whatPercentResult: (x: string, result: string, y: string) => `${x} is ${result}% of ${y}`,
    increased: (value: string, percent: string, result: string) => `${value} increased by ${percent}% = ${result}`,
    decreased: (value: string, percent: string, result: string) => `${value} decreased by ${percent}% = ${result}`,
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function PercentageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('percent-of');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [direction, setDirection] = useState<'increase' | 'decrease'>('increase');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState('');
  const formatNumber = (value: number) => value.toLocaleString(t.locale, { maximumFractionDigits: 4 });

  function handleCalculate() {
    const numA = parseNumberInput(a);
    const numB = parseNumberInput(b);
    if (a.trim() === '' || b.trim() === '' || Number.isNaN(numA) || Number.isNaN(numB)) {
      setError(t.error);
      setResult(null);
      return;
    }
    setError('');

    if (mode === 'percent-of') {
      setResult(t.percentOfResult(formatNumber(numA), formatNumber(numB), formatNumber(percentOf(numA, numB))));
    } else if (mode === 'what-percent') {
      if (numB === 0) {
        setError(t.zero);
        setResult(null);
        return;
      }
      setResult(t.whatPercentResult(formatNumber(numA), formatNumber(whatPercentIs(numA, numB)), formatNumber(numB)));
    } else {
      const changed = applyPercentChange(numA, numB, direction);
      const sentence = direction === 'increase' ? t.increased : t.decreased;
      setResult(sentence(formatNumber(numA), formatNumber(numB), formatNumber(changed)));
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <label htmlFor="percentage-mode">{t.question}</label>
      <select
        id="percentage-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setResult(null);
          setError('');
        }}
      >
        <option value="percent-of">{t.percentOf}</option>
        <option value="what-percent">{t.whatPercent}</option>
        <option value="apply-change">{t.applyChange}</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="percentage-a">{mode === 'apply-change' ? t.value : 'X'}</label>
          <input id="percentage-a" type="text" inputMode="decimal" value={a} onChange={(event) => setA(event.target.value)} />
        </div>
        <div>
          <label htmlFor="percentage-b">{mode === 'apply-change' ? t.percentage : 'Y'}</label>
          <input id="percentage-b" type="text" inputMode="decimal" value={b} onChange={(event) => setB(event.target.value)} />
        </div>
      </div>

      {mode === 'apply-change' && (
        <>
          <label htmlFor="percentage-direction">{t.direction}</label>
          <select id="percentage-direction" value={direction} onChange={(event) => setDirection(event.target.value as 'increase' | 'decrease')}>
            <option value="increase">{t.increase}</option>
            <option value="decrease">{t.decrease}</option>
          </select>
        </>
      )}

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>{result}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
