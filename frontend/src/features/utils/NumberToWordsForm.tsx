import { useState } from 'react';
import extenso from 'extenso';
import { normalizeNumberInput } from '../../utils/normalizeNumberInput';
import './NumberToWordsForm.css';

type Mode = 'number' | 'currency';
type FormState = { phase: 'idle' } | { phase: 'result'; text: string } | { phase: 'error'; message: string };

/** Conversão 100% local via `extenso` (biblioteca dedicada, sem chamada de
 * rede) — regras de número por extenso em português têm bastante
 * irregularidade (concordância de gênero, escalas curta/longa, "cento" vs
 * "cem" etc.) para reimplementar à mão com confiança. */
export function NumberToWordsForm() {
  const [value, setValue] = useState('');
  const [mode, setMode] = useState<Mode>('number');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      const normalized = normalizeNumberInput(value);
      const text =
        mode === 'currency'
          ? extenso(normalized, { mode: 'currency', currency: { code: 'BRL' } })
          : extenso(normalized);
      setState({ phase: 'result', text });
    } catch {
      setState({ phase: 'error', message: 'Não foi possível converter esse valor. Confira se digitou um número válido.' });
    }
  }

  return (
    <section className="number-to-words-form">
      <h3>Número por extenso</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="number-to-words-mode" className="sr-only">
          Tipo de conversão
        </label>
        <select id="number-to-words-mode" value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
          <option value="number">Número</option>
          <option value="currency">Valor em reais (R$)</option>
        </select>

        <label htmlFor="number-to-words-value" className="sr-only">
          Número
        </label>
        <input
          id="number-to-words-value"
          type="text"
          inputMode="decimal"
          required
          placeholder={mode === 'currency' ? 'ex.: 1234,56' : 'ex.: 1234'}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">Converter</button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p>{state.text}</p>
        </div>
      )}

      <p className="hint">A conversão roda inteira no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
