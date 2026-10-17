import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getStockQuote, type StockQuote } from '../../services/utilities';
import './StockQuoteForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockQuote } | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-073, rodada da categoria Investidor) —
// mesmo padrão de ADR-068/069. `locale` muda só a pontuação dos números
// (R$ 1.234,56 → R$1,234.56); a moeda continua a que a brapi devolve.
// Mensagens de erro do backend continuam em PT (ADR-068).
const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Cotação de ações e FIIs',
    tickerLabel: 'Ticker (código da B3)',
    tickerPlaceholder: 'Ex.: PETR4, HGLG11',
    submitting: 'Consultando…',
    submit: 'Consultar',
    dayRange: 'Mínima/máxima do dia',
    previousClose: 'Fechamento anterior',
    priceEarnings: 'P/L',
    earningsPerShare: 'LPA (lucro por ação)',
    hint: 'Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). Não é recomendação de investimento — só uma consulta de dados públicos.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    locale: 'en-US',
    heading: 'B3 stock/REIT quote',
    tickerLabel: 'Ticker (B3 code)',
    tickerPlaceholder: 'E.g. PETR4, HGLG11',
    submitting: 'Looking up…',
    submit: 'Look up',
    dayRange: "Day's low/high",
    previousClose: 'Previous close',
    priceEarnings: 'P/E',
    earningsPerShare: 'EPS (earnings per share)',
    hint: 'Source: brapi.dev (B3 data, quotes delayed up to 30 minutes). Not investment advice — just a lookup of public data.',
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

export function StockQuoteForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="stock-quote-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="stock-quote-ticker" className="sr-only">
          {t.tickerLabel}
        </label>
        <input
          id="stock-quote-ticker"
          type="text"
          required
          placeholder={t.tickerPlaceholder}
          value={ticker}
          onChange={(event) => setTicker(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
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
            {formatMoney(state.data.price, state.data.currency, t.locale)}{' '}
            <span className={state.data.changePercent >= 0 ? 'stock-quote-up' : 'stock-quote-down'}>
              {formatPercent(state.data.changePercent, t.locale)}
            </span>
          </p>

          <dl className="stock-quote-details">
            <dt>{t.dayRange}</dt>
            <dd>
              {formatMoney(state.data.dayLow, state.data.currency, t.locale)} –{' '}
              {formatMoney(state.data.dayHigh, state.data.currency, t.locale)}
            </dd>
            <dt>{t.previousClose}</dt>
            <dd>{formatMoney(state.data.previousClose, state.data.currency, t.locale)}</dd>
            {state.data.priceEarnings !== null && (
              <>
                <dt>{t.priceEarnings}</dt>
                <dd>{state.data.priceEarnings.toLocaleString(t.locale, { maximumFractionDigits: 2 })}</dd>
              </>
            )}
            {state.data.earningsPerShare !== null && (
              <>
                <dt>{t.earningsPerShare}</dt>
                <dd>{formatMoney(state.data.earningsPerShare, state.data.currency, t.locale)}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
