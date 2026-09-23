import { useState } from 'react';
import { arithmeticMean, weightedMean } from '../../utils/average';
import './mathfinance-shared.css';

type Mode = 'simple' | 'weighted';

function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

function parseNumberList(input: string): number[] {
  return input
    .split(/[,\s]+/)
    .map((piece) => piece.trim())
    .filter((piece) => piece.length > 0)
    .map(Number);
}

function parseWeightedList(input: string): { value: number; weight: number }[] {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const [value, weight] = line.split(',').map((part) => Number(part.trim()));
      return { value, weight };
    });
}

export function AverageForm() {
  const [mode, setMode] = useState<Mode>('simple');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    if (mode === 'simple') {
      const values = parseNumberList(input);
      if (values.length === 0 || values.some(Number.isNaN)) {
        setError('Digite números separados por vírgula ou espaço.');
        setResult(null);
        return;
      }
      const result = arithmeticMean(values);
      if (result.ok) {
        setError('');
        setResult(result.average);
      } else {
        setError(result.error);
        setResult(null);
      }
    } else {
      const pairs = parseWeightedList(input);
      if (pairs.length === 0 || pairs.some((pair) => Number.isNaN(pair.value) || Number.isNaN(pair.weight))) {
        setError('Digite uma linha por par "valor,peso" (ex.: 8,2).');
        setResult(null);
        return;
      }
      const result = weightedMean(pairs);
      if (result.ok) {
        setError('');
        setResult(result.average);
      } else {
        setError(result.error);
        setResult(null);
      }
    }
  }

  return (
    <section className="mathfinance-form">
      <h3>Calculadora de média</h3>

      <label htmlFor="average-mode">Tipo</label>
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
        <option value="simple">Média simples</option>
        <option value="weighted">Média ponderada</option>
      </select>

      <label htmlFor="average-input">{mode === 'simple' ? 'Números (separados por vírgula ou espaço)' : 'Um par "valor,peso" por linha'}</label>
      <textarea
        id="average-input"
        rows={mode === 'simple' ? 3 : 5}
        placeholder={mode === 'simple' ? '8, 9, 10, 7' : '8,2\n5,1'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result !== null && (
        <div className="result">
          <p>
            Média: <strong>{formatNumber(result)}</strong>
          </p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
