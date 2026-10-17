import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getStockRanking, type StockRankingEntry, type StockRankingType } from '../../services/utilities';
import './StockRankingForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockRankingEntry[] } | { phase: 'error'; message: string };

const DEFAULT_LIMIT = 10;
const EXPANDED_LIMIT = 20;

// Texto de dentro do formulário (ADR-073, rodada da categoria Investidor) —
// mesmo padrão de StockQuoteForm. Os `value` do <select> ("altas"/"baixas"/
// "volume") são parâmetros da API e não mudam com o idioma.
const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Ranking do dia — ações da B3',
    sortLabel: 'Ordenar por',
    optionGainers: 'Maiores altas',
    optionLosers: 'Maiores baixas',
    optionVolume: 'Mais negociadas',
    submitting: 'Consultando…',
    submit: 'Consultar',
    seeAll: 'Ver todos',
    hint: 'Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). "Maiores altas"/"maiores baixas" excluem ações com volume muito baixo no dia, pra não mostrar saltos de preço sem liquidez real. Não é recomendação de investimento.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    locale: 'en-US',
    heading: 'Daily ranking — B3 stocks',
    sortLabel: 'Sort by',
    optionGainers: 'Top gainers',
    optionLosers: 'Top losers',
    optionVolume: 'Most traded',
    submitting: 'Looking up…',
    submit: 'Look up',
    seeAll: 'See all',
    hint: 'Source: brapi.dev (B3 data, quotes delayed up to 30 minutes). "Top gainers"/"top losers" exclude stocks with very low volume for the day, so price jumps without real liquidity are not shown. Not investment advice.',
    unknownError: 'Unknown error',
  },
};

function formatPercent(value: number, locale: string): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

function formatPrice(value: number, locale: string): string {
  return value.toLocaleString(locale, { style: 'currency', currency: 'BRL' });
}

export function StockRankingForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [tipo, setTipo] = useState<StockRankingType>('altas');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [limite, setLimite] = useState(DEFAULT_LIMIT);
  const [failedLogos, setFailedLogos] = useState<Set<string>>(new Set());

  async function fetchRanking(nextLimite: number) {
    setState({ phase: 'loading' });
    setFailedLogos(new Set());

    try {
      const data = await getStockRanking(tipo, nextLimite);
      setState({ phase: 'result', data });
      setLimite(nextLimite);
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void fetchRanking(DEFAULT_LIMIT);
  }

  function handleVerTodos() {
    void fetchRanking(EXPANDED_LIMIT);
  }

  const isBusy = state.phase === 'loading';
  // "Ver todos" só faz sentido enquanto ainda não pedimos o máximo e a
  // primeira página veio cheia — se voltou menos que DEFAULT_LIMIT, já é
  // tudo que existe pra esse filtro (ex.: poucas ações passam no filtro de
  // volume mínimo de "altas"/"baixas").
  const canExpand = state.phase === 'result' && limite === DEFAULT_LIMIT && state.data.length === DEFAULT_LIMIT;

  return (
    <section className="stock-ranking-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="stock-ranking-tipo">{t.sortLabel}</label>
        <select id="stock-ranking-tipo" value={tipo} onChange={(event) => setTipo(event.target.value as StockRankingType)}>
          <option value="altas">{t.optionGainers}</option>
          <option value="baixas">{t.optionLosers}</option>
          <option value="volume">{t.optionVolume}</option>
        </select>

        <div className="stock-ranking-actions">
          <button type="submit" disabled={isBusy}>
            {isBusy ? t.submitting : t.submit}
          </button>
        </div>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <ol className="stock-ranking-list">
            {state.data.map((entry) => (
              <li key={entry.symbol}>
                {entry.logoUrl && !failedLogos.has(entry.symbol) ? (
                  <img
                    src={entry.logoUrl}
                    alt=""
                    width={48}
                    height={48}
                    className="stock-ranking-logo"
                    onError={() => setFailedLogos((prev) => new Set(prev).add(entry.symbol))}
                  />
                ) : (
                  <span className="stock-ranking-logo stock-ranking-logo-fallback" aria-hidden="true">
                    {entry.symbol.slice(0, 1)}
                  </span>
                )}

                <div className="stock-ranking-info">
                  <strong>{entry.symbol}</strong>
                  <span className="stock-ranking-name">{entry.name}</span>
                </div>

                <span className="stock-ranking-price">{formatPrice(entry.price, t.locale)}</span>

                <span
                  className={
                    entry.changePercent >= 0
                      ? 'stock-ranking-pill stock-ranking-pill-up'
                      : 'stock-ranking-pill stock-ranking-pill-down'
                  }
                >
                  {formatPercent(entry.changePercent, t.locale)}
                </span>
              </li>
            ))}
          </ol>

          {canExpand && (
            <button type="button" className="stock-ranking-ver-todos" onClick={handleVerTodos} disabled={isBusy}>
              {t.seeAll}
            </button>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
