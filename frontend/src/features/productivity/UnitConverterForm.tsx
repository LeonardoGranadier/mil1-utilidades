import { useState } from 'react';
import { convertUnit, UNIT_LABELS, UNIT_OPTIONS, type UnitCategory } from '../../utils/unitConverter';
import './productivity-shared.css';

const CATEGORY_LABELS: Record<UnitCategory, string> = {
  length: 'Comprimento',
  weight: 'Peso/massa',
  volume: 'Volume',
  temperature: 'Temperatura',
};

function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
}

export function UnitConverterForm() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState(UNIT_OPTIONS.length[0]);
  const [to, setTo] = useState(UNIT_OPTIONS.length[1]);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');

  function handleCategoryChange(newCategory: UnitCategory) {
    setCategory(newCategory);
    setFrom(UNIT_OPTIONS[newCategory][0]);
    setTo(UNIT_OPTIONS[newCategory][1]);
    setResult(null);
    setError('');
  }

  function handleConvert() {
    const numValue = Number(value);
    if (value.trim() === '' || Number.isNaN(numValue)) {
      setError('Digite um número válido.');
      setResult(null);
      return;
    }
    const calc = convertUnit(numValue, category, from, to);
    if (calc.ok) {
      setError('');
      setResult(calc.value);
    } else {
      setError(calc.error);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>Conversor de unidades</h3>

      <label htmlFor="unit-category">Categoria</label>
      <select id="unit-category" value={category} onChange={(event) => handleCategoryChange(event.target.value as UnitCategory)}>
        {(Object.keys(CATEGORY_LABELS) as UnitCategory[]).map((key) => (
          <option key={key} value={key}>
            {CATEGORY_LABELS[key]}
          </option>
        ))}
      </select>

      <label htmlFor="unit-value">Valor</label>
      <input id="unit-value" type="text" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />

      <div className="productivity-row">
        <div>
          <label htmlFor="unit-from">De</label>
          <select id="unit-from" value={from} onChange={(event) => setFrom(event.target.value)}>
            {UNIT_OPTIONS[category].map((unit) => (
              <option key={unit} value={unit}>
                {UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="unit-to">Para</label>
          <select id="unit-to" value={to} onChange={(event) => setTo(event.target.value)}>
            {UNIT_OPTIONS[category].map((unit) => (
              <option key={unit} value={unit}>
                {UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleConvert} disabled={!value.trim()}>
          Converter
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result !== null && (
        <div className="result">
          <p>
            {formatNumber(Number(value))} {from} = <strong>{formatNumber(result)} {to}</strong>
          </p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
