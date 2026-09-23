import { useState } from 'react';
import { getCurrencyConversion } from '../../services/utilities';
import { CURRENCIES } from '../../utils/currencies';
import './CurrencyConverterForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; value: number; rate: number }
  | { phase: 'error'; message: string };

export function CurrencyConverterForm() {
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('BRL');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const result = await getCurrencyConversion(from, to, amount);
      const value = result.rates[to];
      setState({ phase: 'result', value, rate: value / result.amount });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setState({ phase: 'idle' });
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="currency-converter-form">
      <h3>Conversor de moedas</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="currency-amount" className="sr-only">
          Valor
        </label>
        <input
          id="currency-amount"
          type="text"
          inputMode="decimal"
          required
          placeholder="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />

        <div className="currency-pair">
          <div>
            <label htmlFor="currency-from" className="sr-only">
              Moeda de origem
            </label>
            <select id="currency-from" value={from} onChange={(event) => setFrom(event.target.value)}>
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} — {currency.name}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="currency-swap" onClick={swap} aria-label="Trocar moedas de lugar">
            ⇄
          </button>

          <div>
            <label htmlFor="currency-to" className="sr-only">
              Moeda de destino
            </label>
            <select id="currency-to" value={to} onChange={(event) => setTo(event.target.value)}>
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} — {currency.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p className="valor">
            {state.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {to}
          </p>
          <p className="taxa">
            1 {from} = {state.rate.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {to}
          </p>
        </div>
      )}

      <p className="hint">Fonte: Banco Central Europeu, via Frankfurter (dados públicos, sem custo).</p>
    </section>
  );
}
