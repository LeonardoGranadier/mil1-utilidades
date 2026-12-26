import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import extenso from 'extenso';
import { normalizeTypedNumber } from '../../utils/normalizeNumberInput';
import './NumberToWordsForm.css';

type Mode = 'number' | 'currency';
type FormState = { phase: 'idle' } | { phase: 'result'; text: string } | { phase: 'error' };

const TEXT = {
  pt: {
    heading: 'Número por extenso',
    mode: 'Tipo de conversão',
    number: 'Número',
    currency: 'Valor em reais (R$)',
    currencyExample: 'ex.: 1234,56',
    numberExample: 'ex.: 1234',
    submit: 'Converter',
    error: 'Não foi possível converter esse valor. Confira se digitou um número válido.',
    hint: 'A conversão roda inteira no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Number to words',
    mode: 'Conversion type',
    number: 'Number',
    currency: 'Amount in Brazilian reais (R$)',
    currencyExample: 'e.g. 1234.56',
    numberExample: 'e.g. 1234',
    submit: 'Convert',
    error: 'Could not convert this value. Check that you typed a valid number.',
    hint: 'The result is in Portuguese, for Brazilian checks, contracts and receipts. Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

/** Conversão 100% local via `extenso` (biblioteca dedicada, sem chamada de
 * rede) — regras de número por extenso em português têm bastante
 * irregularidade (concordância de gênero, escalas curta/longa, "cento" vs
 * "cem" etc.) para reimplementar à mão com confiança. */
export function NumberToWordsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [value, setValue] = useState('');
  const [mode, setMode] = useState<Mode>('number');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      const normalized = normalizeTypedNumber(value);
      const text =
        mode === 'currency'
          ? extenso(normalized, { mode: 'currency', currency: { code: 'BRL' } })
          : extenso(normalized);
      setState({ phase: 'result', text });
    } catch {
      setState({ phase: 'error' });
    }
  }

  return (
    <section className="number-to-words-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="number-to-words-mode" className="sr-only">
          {t.mode}
        </label>
        <select id="number-to-words-mode" value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
          <option value="number">{t.number}</option>
          <option value="currency">{t.currency}</option>
        </select>

        <label htmlFor="number-to-words-value" className="sr-only">
          {t.number}
        </label>
        <input
          id="number-to-words-value"
          type="text"
          inputMode="decimal"
          required
          placeholder={mode === 'currency' ? t.currencyExample : t.numberExample}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">{t.submit}</button>
      </form>

      {state.phase === 'error' && <p className="error">{t.error}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p lang="pt-BR">{state.text}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
