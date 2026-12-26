import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getIndexSeries } from '../../services/publicData';
import { correctAmount, FIRST_MONTH, type IndexId, type InflationResult } from '../../utils/inflation';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './mathfinance-shared.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; amount: number; startMonth: string; data: InflationResult }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Correção pela inflação',
    amount: 'Valor (R$)',
    month: 'Mês',
    year: 'Ano',
    index: 'Índice',
    ipca: 'IPCA (inflação oficial)',
    igpm: 'IGP-M (comum em aluguel)',
    submit: 'Corrigir valor',
    submitting: 'Consultando…',
    invalidAmount: 'Digite um valor maior que zero.',
    noIndex: 'Ainda não há índice divulgado para esse mês. Escolha um mês anterior.',
    unavailable: 'Não foi possível consultar o Banco Central agora. Verifique sua internet e tente de novo.',
    equals: (amount: string, start: string, last: string) => `${amount} em ${start} equivalem, em ${last}, a:`,
    accumulated: 'Variação no período',
    last12: 'Últimos 12 meses',
    hint: 'Fonte: Banco Central do Brasil. Conta a variação do mês inicial até o último índice divulgado. Só o índice é consultado: o valor que você digita não sai do seu aparelho.',
  },
  en: {
    locale: 'en-US',
    heading: 'Inflation adjustment',
    amount: 'Amount (R$)',
    month: 'Month',
    year: 'Year',
    index: 'Index',
    ipca: 'IPCA (official inflation)',
    igpm: 'IGP-M (common in rent)',
    submit: 'Adjust amount',
    submitting: 'Looking up…',
    invalidAmount: 'Enter an amount greater than zero.',
    noIndex: 'No index has been published for that month yet. Choose an earlier month.',
    unavailable: "Could not reach Brazil's Central Bank right now. Check your connection and try again.",
    equals: (amount: string, start: string, last: string) => `${amount} in ${start} is equivalent, in ${last}, to:`,
    accumulated: 'Change over the period',
    last12: 'Last 12 months',
    hint: 'Source: Central Bank of Brazil. Counts the change from the starting month through the latest published index. Only the index is looked up: the amount you type never leaves your device.',
  },
};

const FIRST_YEAR = Number(FIRST_MONTH.slice(0, 4));
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

function formatMonth(month: string, locale: string): string {
  const [year, number] = month.split('-').map(Number);
  return new Date(year, number - 1, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
}

export function InflationForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const currentYear = new Date().getFullYear();
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState('01');
  const [year, setYear] = useState(String(currentYear - 10));
  const [index, setIndex] = useState<IndexId>('ipca');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  const years = Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, offset) => String(currentYear - offset));
  // Em 1994 só valem os meses a partir do real.
  const months = MONTHS.filter((value) => `${year}-${value}` >= FIRST_MONTH);

  function change(apply: () => void) {
    apply();
    setState({ phase: 'idle' });
  }

  function changeYear(value: string) {
    change(() => {
      setYear(value);
      if (`${value}-${month}` < FIRST_MONTH) setMonth(FIRST_MONTH.slice(5));
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = parseNumberInput(amount);
    if (!(value > 0)) {
      setState({ phase: 'error', message: t.invalidAmount });
      return;
    }

    setState({ phase: 'loading' });
    const startMonth = `${year}-${month}`;
    try {
      const data = correctAmount(value, startMonth, await getIndexSeries(index));
      setState(data ? { phase: 'result', amount: value, startMonth, data } : { phase: 'error', message: t.noIndex });
    } catch {
      setState({ phase: 'error', message: t.unavailable });
    }
  }

  const isBusy = state.phase === 'loading';
  const money = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const percent = (value: number) =>
    `${value.toLocaleString(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={isBusy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
          <div className="mathfinance-row">
            <div>
              <label htmlFor="inflation-amount">{t.amount}</label>
              <input
                id="inflation-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(event) => change(() => setAmount(event.target.value))}
              />
            </div>
            <div>
              <label htmlFor="inflation-index">{t.index}</label>
              <select
                id="inflation-index"
                value={index}
                onChange={(event) => change(() => setIndex(event.target.value as IndexId))}
              >
                <option value="ipca">{t.ipca}</option>
                <option value="igpm">{t.igpm}</option>
              </select>
            </div>
          </div>
          <div className="mathfinance-row">
            <div>
              <label htmlFor="inflation-month">{t.month}</label>
              <select id="inflation-month" value={month} onChange={(event) => change(() => setMonth(event.target.value))}>
                {months.map((value) => (
                  <option key={value} value={value}>
                    {new Date(2000, Number(value) - 1, 1).toLocaleDateString(t.locale, { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inflation-year">{t.year}</label>
              <select id="inflation-year" value={year} onChange={(event) => changeYear(event.target.value)}>
                {years.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mathfinance-actions">
            <button type="submit">{isBusy ? t.submitting : t.submit}</button>
          </div>
        </fieldset>
      </form>

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {state.message}
        </p>
      )}

      {state.phase === 'result' && (
        <div className="result" aria-live="polite">
          <p>
            {t.equals(money(state.amount), formatMonth(state.startMonth, t.locale), formatMonth(state.data.lastMonth, t.locale))}
          </p>
          <p>
            <strong style={{ fontSize: '1.6rem' }}>{money(state.data.corrected)}</strong>
          </p>
          <p>
            {t.accumulated}: <strong>{percent(state.data.accumulated)}</strong>
          </p>
          <p>
            {t.last12}: <strong>{percent(state.data.last12Months)}</strong>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
