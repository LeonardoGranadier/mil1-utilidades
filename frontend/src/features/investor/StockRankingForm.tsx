import { useState } from 'react';
import { getStockRanking, type StockRankingEntry, type StockRankingType } from '../../services/utilities';
import './StockRankingForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: StockRankingEntry[] } | { phase: 'error'; message: string };

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function StockRankingForm() {
  const [tipo, setTipo] = useState<StockRankingType>('altas');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getStockRanking(tipo, 10);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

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
        <ol className="result stock-ranking-list">
          {state.data.map((entry) => (
            <li key={entry.symbol}>
              <div>
                <strong>{entry.symbol}</strong>
                <span className="stock-ranking-name">{entry.name}</span>
              </div>
              <span className={entry.changePercent >= 0 ? 'stock-quote-up' : 'stock-quote-down'}>
                {formatPercent(entry.changePercent)}
              </span>
            </li>
          ))}
        </ol>
      )}

      <p className="hint">
        Fonte: brapi.dev (dados da B3, cotação com até 30 minutos de atraso). "Maiores altas"/"maiores baixas" excluem
        ações com volume muito baixo no dia, pra não mostrar saltos de preço sem liquidez real. Não é recomendação de
        investimento.
      </p>
    </section>
  );
}
