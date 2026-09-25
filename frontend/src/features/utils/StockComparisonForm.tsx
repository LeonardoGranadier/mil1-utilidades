import { useState } from 'react';
import { getStockComparison, type StockQuote } from '../../services/utilities';
import './StockComparisonForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockQuote[] } | { phase: 'error'; message: string };

function formatMoney(value: number, currency: string): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency });
}

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function StockComparisonForm() {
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="stock-comparison-form">
      <h3>Comparador de ações e FIIs</h3>

      <form onSubmit={handleSubmit}>
        {tickers.map((ticker, index) => (
          <div className="stock-comparison-row" key={index}>
            <label htmlFor={`stock-comparison-ticker-${index}`} className="sr-only">
              Ticker {index + 1}
            </label>
            <input
              id={`stock-comparison-ticker-${index}`}
              type="text"
              placeholder="Ex.: PETR4"
              value={ticker}
              onChange={(event) => updateTicker(index, event.target.value)}
            />
            {tickers.length > 2 && (
              <button type="button" onClick={() => removeTicker(index)} aria-label={`Remover ticker ${index + 1}`}>
                ✕
              </button>
            )}
          </div>
        ))}
        {tickers.length < 5 && (
          <button type="button" onClick={addTicker}>
            + Adicionar ticker
          </button>
        )}

        <div className="stock-comparison-actions">
          <button type="submit" disabled={isBusy}>
            {isBusy ? 'Comparando…' : 'Comparar'}
          </button>
        </div>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result stock-comparison-table-wrap">
          <table className="stock-comparison-table">
            <thead>
              <tr>
                <th>Ativo</th>
                <th>Preço</th>
                <th>Variação</th>
                <th>P/L</th>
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
                  <td>{formatMoney(quote.price, quote.currency)}</td>
                  <td className={quote.changePercent >= 0 ? 'stock-quote-up' : 'stock-quote-down'}>
                    {formatPercent(quote.changePercent)}
                  </td>
                  <td>{quote.priceEarnings !== null ? quote.priceEarnings.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">
        Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). Não é recomendação de investimento.
      </p>
    </section>
  );
}
