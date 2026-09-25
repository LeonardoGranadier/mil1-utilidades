import { useState } from 'react';
import { getStockRanking, type StockRankingEntry, type StockRankingType } from '../../services/utilities';
import './StockRankingForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockRankingEntry[] } | { phase: 'error'; message: string };

const DEFAULT_LIMIT = 10;
const EXPANDED_LIMIT = 20;

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

function formatPrice(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function StockRankingForm() {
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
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
      <h3>Ranking do dia — ações da B3</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="stock-ranking-tipo">Ordenar por</label>
        <select id="stock-ranking-tipo" value={tipo} onChange={(event) => setTipo(event.target.value as StockRankingType)}>
          <option value="altas">Maiores altas</option>
          <option value="baixas">Maiores baixas</option>
          <option value="volume">Mais negociadas</option>
        </select>

        <div className="stock-ranking-actions">
          <button type="submit" disabled={isBusy}>
            {isBusy ? 'Consultando…' : 'Consultar'}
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
                    width={32}
                    height={32}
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

                <span className="stock-ranking-price">{formatPrice(entry.price)}</span>

                <span
                  className={
                    entry.changePercent >= 0
                      ? 'stock-ranking-pill stock-ranking-pill-up'
                      : 'stock-ranking-pill stock-ranking-pill-down'
                  }
                >
                  {formatPercent(entry.changePercent)}
                </span>
              </li>
            ))}
          </ol>

          {canExpand && (
            <button type="button" className="stock-ranking-ver-todos" onClick={handleVerTodos} disabled={isBusy}>
              Ver todos
            </button>
          )}
        </div>
      )}

      <p className="hint">
        Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). "Maiores altas"/"maiores baixas" excluem
        ações com volume muito baixo no dia, pra não mostrar saltos de preço sem liquidez real. Não é recomendação de
        investimento.
      </p>
    </section>
  );
}
