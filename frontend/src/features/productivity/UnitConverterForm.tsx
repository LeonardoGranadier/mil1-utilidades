import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { convertUnit, UNIT_LABELS, UNIT_OPTIONS, type UnitCategory } from '../../utils/unitConverter';
import './productivity-shared.css';

// Mesmas chaves (e mesmo tipo) de `UNIT_LABELS`, só o nome em inglês.
const UNIT_LABELS_EN: Record<string, string> = {
  mm: 'Millimeter (mm)',
  cm: 'Centimeter (cm)',
  m: 'Meter (m)',
  km: 'Kilometer (km)',
  in: 'Inch (in)',
  ft: 'Foot (ft)',
  yd: 'Yard (yd)',
  mi: 'Mile (mi)',
  mg: 'Milligram (mg)',
  g: 'Gram (g)',
  kg: 'Kilogram (kg)',
  ton: 'Metric ton (t)',
  oz: 'Ounce (oz)',
  lb: 'Pound (lb)',
  ml: 'Milliliter (ml)',
  l: 'Liter (l)',
  m3: 'Cubic meter (m³)',
  gal: 'US gallon (gal)',
  C: 'Celsius (°C)',
  F: 'Fahrenheit (°F)',
  K: 'Kelvin (K)',
};

const CATEGORIES: UnitCategory[] = ['length', 'weight', 'volume', 'temperature'];

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073. `locale` muda só a pontuação do resultado
// (ADR-073). Os nomes das unidades em PT continuam em `UNIT_LABELS` (util);
// os em EN ficam aqui, com as mesmas chaves — os `value` dos `<select>` não
// mudam. O único erro de `convertUnit` (unidade fora da categoria) não chega
// pela tela, mas sai no idioma da tela se chegar.
const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Conversor de unidades',
    category: 'Categoria',
    categories: {
      length: 'Comprimento',
      weight: 'Peso/massa',
      volume: 'Volume',
      temperature: 'Temperatura',
    } satisfies Record<UnitCategory, string>,
    value: 'Valor',
    from: 'De',
    to: 'Para',
    convert: 'Converter',
    unitLabels: UNIT_LABELS,
    invalidNumber: 'Digite um número válido.',
    unknownUnit: 'Unidade não reconhecida para esta categoria.',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    locale: 'en-US',
    heading: 'Unit converter',
    category: 'Category',
    categories: {
      length: 'Length',
      weight: 'Weight/mass',
      volume: 'Volume',
      temperature: 'Temperature',
    } satisfies Record<UnitCategory, string>,
    value: 'Value',
    from: 'From',
    to: 'To',
    convert: 'Convert',
    unitLabels: UNIT_LABELS_EN,
    invalidNumber: 'Enter a valid number.',
    unknownUnit: 'Unit not recognized for this category.',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

function formatNumber(value: number, locale: string): string {
  return value.toLocaleString(locale, { maximumFractionDigits: 6 });
}

export function UnitConverterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setError(t.invalidNumber);
      setResult(null);
      return;
    }
    const calc = convertUnit(numValue, category, from, to);
    if (calc.ok) {
      setError('');
      setResult(calc.value);
    } else {
      setError(t.unknownUnit);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>

      <label htmlFor="unit-category">{t.category}</label>
      <select id="unit-category" value={category} onChange={(event) => handleCategoryChange(event.target.value as UnitCategory)}>
        {CATEGORIES.map((key) => (
          <option key={key} value={key}>
            {t.categories[key]}
          </option>
        ))}
      </select>

      <label htmlFor="unit-value">{t.value}</label>
      <input id="unit-value" type="text" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />

      <div className="productivity-row">
        <div>
          <label htmlFor="unit-from">{t.from}</label>
          <select id="unit-from" value={from} onChange={(event) => setFrom(event.target.value)}>
            {UNIT_OPTIONS[category].map((unit) => (
              <option key={unit} value={unit}>
                {t.unitLabels[unit]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="unit-to">{t.to}</label>
          <select id="unit-to" value={to} onChange={(event) => setTo(event.target.value)}>
            {UNIT_OPTIONS[category].map((unit) => (
              <option key={unit} value={unit}>
                {t.unitLabels[unit]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleConvert} disabled={!value.trim()}>
          {t.convert}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result !== null && (
        <div className="result">
          <p>
            {formatNumber(Number(value), t.locale)} {from} = <strong>
              {formatNumber(result, t.locale)} {to}
            </strong>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
