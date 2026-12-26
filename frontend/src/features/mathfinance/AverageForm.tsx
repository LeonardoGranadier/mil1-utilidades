import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { arithmeticMean, parseNumberList, parseWeightedList, weightedMean } from '../../utils/average';
import './mathfinance-shared.css';

type Mode = 'simple' | 'weighted';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Calculadora de média',
    type: 'Tipo',
    simple: 'Média simples',
    weighted: 'Média ponderada',
    simpleLabel: 'Números (separados por vírgula, espaço ou ponto e vírgula)',
    weightedLabel: 'Um par "valor,peso" por linha (com decimais: "7,5;2")',
    calculate: 'Calcular',
    simpleError: 'Digite números separados por vírgula, espaço ou ponto e vírgula (com decimais, use ponto e vírgula: 7,5; 8; 9,25).',
    weightedError: 'Digite uma linha por par "valor,peso" (ex.: 8,2) ou, com decimais, "valor;peso" (ex.: 7,5;2).',
    zeroWeight: 'A soma dos pesos não pode ser zero.',
    average: 'Média',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    locale: 'en-US',
    heading: 'Average calculator',
    type: 'Type',
    simple: 'Simple average',
    weighted: 'Weighted average',
    simpleLabel: 'Numbers (separated by commas, spaces or semicolons)',
    weightedLabel: 'One "value,weight" pair per line (e.g. "7.5,2")',
    calculate: 'Calculate',
    simpleError: 'Enter numbers separated by commas, spaces or semicolons (e.g. 7.5, 8, 9.25).',
    weightedError: 'Enter one "value,weight" pair per line (e.g. 7.5,2).',
    zeroWeight: 'The weights cannot add up to zero.',
    average: 'Average',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function AverageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('simple');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');
  const formatNumber = (value: number) => value.toLocaleString(t.locale, { maximumFractionDigits: 4 });

  function handleCalculate() {
    if (mode === 'simple') {
      const values = parseNumberList(input);
      if (values.length === 0 || values.some(Number.isNaN)) {
        setError(t.simpleError);
        setResult(null);
        return;
      }
      const result = arithmeticMean(values);
      // Lista vazia já foi recusada acima.
      setError('');
      setResult(result.ok ? result.average : null);
    } else {
      const pairs = parseWeightedList(input);
      if (pairs.length === 0 || pairs.some((pair) => Number.isNaN(pair.value) || Number.isNaN(pair.weight))) {
        setError(t.weightedError);
        setResult(null);
        return;
      }
      const result = weightedMean(pairs);
      if (result.ok) {
        setError('');
        setResult(result.average);
      } else {
        setError(t.zeroWeight);
        setResult(null);
      }
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <label htmlFor="average-mode">{t.type}</label>
      <select
        id="average-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setInput('');
          setResult(null);
          setError('');
        }}
      >
        <option value="simple">{t.simple}</option>
        <option value="weighted">{t.weighted}</option>
      </select>

      <label htmlFor="average-input">{mode === 'simple' ? t.simpleLabel : t.weightedLabel}</label>
      <textarea
        id="average-input"
        rows={mode === 'simple' ? 3 : 5}
        placeholder={mode === 'simple' ? '8, 9, 10, 7' : '8,2\n5,1'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result !== null && (
        <div className="result">
          <p>
            {t.average}: <strong>{formatNumber(result)}</strong>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
