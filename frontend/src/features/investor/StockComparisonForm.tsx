import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getStockComparison, type StockQuote } from '../../services/utilities';
import './StockComparisonForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockQuote[] } | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-073, rodada da categoria Investidor) —
// mesmo padrão de StockQuoteForm.
const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Comparador de ações e FIIs',
    tickerLabel: (n: number) => `Ticker ${n}`,
    tickerPlaceholder: 'Ex.: PETR4',
    removeTicker: (n: number) => `Remover ticker ${n}`,
    addTicker: '+ Adicionar ticker',
    submitting: 'Comparando…',
    submit: 'Comparar',
    colAsset: 'Ativo',
    colPrice: 'Preço',
    colChange: 'Variação',
    colPriceEarnings: 'P/L',
    hint: 'Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). Não é recomendação de investimento.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    locale: 'en-US',
    heading: 'B3 stock/REIT comparator',
    tickerLabel: (n: number) => `Ticker ${n}`,
    tickerPlaceholder: 'E.g. PETR4',
    removeTicker: (n: number) => `Remove ticker ${n}`,
    addTicker: '+ Add ticker',
    submitting: 'Comparing…',
    submit: 'Compare',
    colAsset: 'Asset',
    colPrice: 'Price',
    colChange: 'Change',
    colPriceEarnings: 'P/E',
    hint: 'Source: brapi.dev (B3 data, quotes delayed up to 30 minutes). Not investment advice.',
    unknownError: 'Unknown error',
  },
};

function formatMoney(value: number, currency: string, locale: string): string {
  return value.toLocaleString(locale, { style: 'currency', currency });
}

function formatPercent(value: number, locale: string): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function StockComparisonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [tickers, setTickers] = useState(['PETR4', 'VALE3']);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  function updateTicker(index: number, value: string) {
    setTickers((prev) => prev.map((ticker, i) => (i === index ? value : ticker)));
  }

  function addTicker() {
    if (tickers.length < 5) setTickers((prev) => [...prev, '']);
  }

  function removeTicker(index: number) {
    if (tickers.length > 2) setTickers((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getStockComparison(tickers.filter((ticker) => ticker.trim()));
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="stock-comparison-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        {tickers.map((ticker, index) => (
          <div className="stock-comparison-row" key={index}>
            <label htmlFor={`stock-comparison-ticker-${index}`} className="sr-only">
              {t.tickerLabel(index + 1)}
            </label>
            <input
              id={`stock-comparison-ticker-${index}`}
              type="text"
              placeholder={t.tickerPlaceholder}
              value={ticker}
              onChange={(event) => updateTicker(index, event.target.value)}
            />
            {tickers.length > 2 && (
              <button type="button" onClick={() => removeTicker(index)} aria-label={t.removeTicker(index + 1)}>
                ✕
              </button>
            )}
          </div>
        ))}
        {tickers.length < 5 && (
          <button type="button" onClick={addTicker}>
            {t.addTicker}
          </button>
        )}

        <div className="stock-comparison-actions">
          <button type="submit" disabled={isBusy}>
            {isBusy ? t.submitting : t.submit}
          </button>
        </div>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result stock-comparison-table-wrap">
          <table className="stock-comparison-table">
            <thead>
              <tr>
                <th>{t.colAsset}</th>
                <th>{t.colPrice}</th>
                <th>{t.colChange}</th>
                <th>{t.colPriceEarnings}</th>
              </tr>
            </thead>
            <tbody>
              {state.data.map((quote) => (
                <tr key={quote.symbol}>
                  <td>
                    <strong>{quote.symbol}</strong>
                    <br />
                    <span className="stock-comparison-name">{quote.name}</span>
                  </td>
                  <td>{formatMoney(quote.price, quote.currency, t.locale)}</td>
                  <td className={quote.changePercent >= 0 ? 'stock-quote-up' : 'stock-quote-down'}>
                    {formatPercent(quote.changePercent, t.locale)}
                  </td>
                  <td>
                    {quote.priceEarnings !== null
                      ? quote.priceEarnings.toLocaleString(t.locale, { maximumFractionDigits: 2 })
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
