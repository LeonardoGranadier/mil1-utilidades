import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCurrencyConversion } from '../../services/utilities';
import { CURRENCIES } from '../../utils/currencies';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './CurrencyConverterForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; from: string; to: string; amount: number; value: number; rate: number }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Conversor de moedas',
    amount: 'Valor',
    source: 'Moeda de origem',
    target: 'Moeda de destino',
    swap: 'Trocar moedas de lugar',
    submit: 'Converter',
    submitting: 'Convertendo…',
    invalid: 'Digite um valor maior que zero.',
    unknownError: 'Erro desconhecido',
    hint: 'Fonte: Banco Central Europeu, via Frankfurter (dados públicos, sem custo).',
  },
  en: {
    locale: 'en-US',
    heading: 'Currency converter',
    amount: 'Amount',
    source: 'From currency',
    target: 'To currency',
    swap: 'Swap currencies',
    submit: 'Convert',
    submitting: 'Converting…',
    invalid: 'Enter an amount greater than zero.',
    unknownError: 'Unknown error',
    hint: 'Source: European Central Bank, via Frankfurter (public data, free).',
  },
};

export function CurrencyConverterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('BRL');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const numAmount = parseNumberInput(amount);
    if (!(numAmount > 0)) {
      setState({ phase: 'error', message: t.invalid });
      return;
    }
    setState({ phase: 'loading' });

    try {
      const result = await getCurrencyConversion(from, to, String(numAmount));
      const value = result.rates[to];
      setState({ phase: 'result', from, to, amount: numAmount, value, rate: value / result.amount });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  // O resultado na tela é do par anterior: some quando o par muda.
  function choose(set: (code: string) => void, code: string) {
    set(code);
    setState({ phase: 'idle' });
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setState({ phase: 'idle' });
  }

  const currencyName = ({ code, name }: { code: string; name: string }) =>
    language === 'en' ? (new Intl.DisplayNames('en', { type: 'currency' }).of(code) ?? code) : name;
  const isBusy = state.phase === 'loading';

  return (
    <section className="currency-converter-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="currency-amount" className="sr-only">
          {t.amount}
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
              {t.source}
            </label>
            <select id="currency-from" value={from} onChange={(event) => choose(setFrom, event.target.value)}>
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} — {currencyName(currency)}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="currency-swap" onClick={swap} aria-label={t.swap}>
            ⇄
          </button>

          <div>
            <label htmlFor="currency-to" className="sr-only">
              {t.target}
            </label>
            <select id="currency-to" value={to} onChange={(event) => choose(setTo, event.target.value)}>
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} — {currencyName(currency)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p>
            {state.amount.toLocaleString(t.locale, { maximumFractionDigits: 4 })} {state.from} =
          </p>
          <p className="valor">
            {state.value.toLocaleString(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {state.to}
          </p>
          <p className="taxa">
            1 {state.from} = {state.rate.toLocaleString(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {state.to}
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
