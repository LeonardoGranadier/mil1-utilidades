import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { BINARY_UNITS, BIT_UNITS, convertStorage, DECIMAL_UNITS, type StorageUnit } from '../../utils/storageUnits';
import '../mathfinance/mathfinance-shared.css';
import './productivity-shared.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Conversor de armazenamento',
    value: 'Valor',
    unit: 'Unidade',
    invalid: 'Digite um número válido, de zero para cima.',
    decimal: 'De 1.000 em 1.000 (caixa do HD, celular, internet)',
    binary: 'De 1.024 em 1.024 (o que o Windows mostra)',
    bits: 'Em bits (velocidade da internet)',
    windows: (value: string) => `No Windows, isso aparece como ${value}: ele conta de 1.024 em 1.024, mas escreve GB. Não falta espaço.`,
    hint: 'Um byte são 8 bits: por isso uma internet de 500 megabits baixa, no máximo, 62,5 megabytes por segundo. Roda inteiro no seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Storage unit converter',
    value: 'Value',
    unit: 'Unit',
    invalid: 'Enter a valid number, zero or more.',
    decimal: 'In steps of 1,000 (drive boxes, phones, internet)',
    binary: 'In steps of 1,024 (what Windows shows)',
    bits: 'In bits (internet speed)',
    windows: (value: string) => `Windows shows this as ${value}: it counts in steps of 1,024 but writes GB. No space is missing.`,
    hint: 'One byte is 8 bits, so a 500 megabit connection downloads 62.5 megabytes per second at most. Runs entirely in your browser.',
  },
};

const GROUPS = [
  ['decimal', DECIMAL_UNITS],
  ['binary', BINARY_UNITS],
  ['bits', BIT_UNITS],
] as const;

export function StorageUnitsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [unit, setUnit] = useState<StorageUnit>('GB');
  const value = parseNumberInput(text);
  const valid = value >= 0 && value <= 1e15;

  const number = (amount: number, digits = 6) =>
    // Número grande sai inteiro: 976.562.500 não pode virar 976.563.000.
    amount.toLocaleString(t.locale, amount >= 1000 ? { maximumFractionDigits: 2 } : { maximumSignificantDigits: digits });
  const gibibytes = valid ? convertStorage(value, unit, 'GiB') : 0;
  // Só onde a confusão acontece: tamanho vendido em GB ou TB.
  const showWindows = valid && value > 0 && (unit === 'GB' || unit === 'TB');

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>
      <div className="productivity-row">
        <div>
          <label htmlFor="storage-value">{t.value}</label>
          <input
            id="storage-value"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="256"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="storage-unit">{t.unit}</label>
          <select id="storage-unit" value={unit} onChange={(event) => setUnit(event.target.value as StorageUnit)}>
            {GROUPS.map(([group, units]) => (
              <optgroup key={group} label={t[group]}>
                {units.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {text.trim() !== '' && !valid && (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      )}
      {text.trim() !== '' && valid && (
        <div className="result">
          {showWindows && (
            <p>{t.windows(gibibytes >= 1024 ? `${number(gibibytes / 1024, 3)} TB` : `${number(gibibytes, 3)} GB`)}</p>
          )}
          {GROUPS.map(([group, units]) => (
            <div key={group}>
              <h4>{t[group]}</h4>
              <dl className="rates-list">
                {units.map((item) => (
                  <div key={item}>
                    <dt>{item}</dt>
                    <dd>{number(convertStorage(value, unit, item))}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
