import { useState } from 'react';
import { getStockQuote, type StockQuote } from '../../services/utilities';
import './StockQuoteForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockQuote } | { phase: 'error'; message: string };

function formatMoney(value: number, currency: string): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency });
}

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function StockQuoteForm() {
  const [ticker, setTicker] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [logoFailed, setLogoFailed] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });
    setLogoFailed(false);

    try {
      const data = await getStockQuote(ticker);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="stock-quote-form">
      <h3>Cotação de ações e FIIs</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="stock-quote-ticker" className="sr-only">
          Ticker (código da B3)
        </label>
        <input
          id="stock-quote-ticker"
          type="text"
          required
          placeholder="Ex.: PETR4, HGLG11"
          value={ticker}
          onChange={(event) => setTicker(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <div className="stock-quote-header">
            {state.data.logoUrl && !logoFailed && (
              <img src={state.data.logoUrl} alt="" width={32} height={32} onError={() => setLogoFailed(true)} />
            )}
            <div>
              <p className="stock-quote-symbol">{state.data.symbol}</p>
              <p className="stock-quote-name">{state.data.name}</p>
            </div>
          </div>

          <p className="stock-quote-price">
            {formatMoney(state.data.price, state.data.currency)}{' '}
            <span className={state.data.changePercent >= 0 ? 'stock-quote-up' : 'stock-quote-down'}>
              {formatPercent(state.data.changePercent)}
            </span>
          </p>

          <dl className="stock-quote-details">
            <dt>Mínima/máxima do dia</dt>
            <dd>
              {formatMoney(state.data.dayLow, state.data.currency)} – {formatMoney(state.data.dayHigh, state.data.currency)}
            </dd>
            <dt>Fechamento anterior</dt>
            <dd>{formatMoney(state.data.previousClose, state.data.currency)}</dd>
            {state.data.priceEarnings !== null && (
              <>
                <dt>P/L</dt>
                <dd>{state.data.priceEarnings.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</dd>
              </>
            )}
            {state.data.earningsPerShare !== null && (
              <>
                <dt>LPA (lucro por ação)</dt>
                <dd>{formatMoney(state.data.earningsPerShare, state.data.currency)}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      <p className="hint">
        Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). Não é recomendação de investimento — só uma
        consulta de dados públicos.
      </p>
    </section>
  );
}
