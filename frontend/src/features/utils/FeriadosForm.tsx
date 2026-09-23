import { useState } from 'react';
import { getFeriados, type Feriado } from '../../services/utilities';
import './FeriadosForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: Feriado[] } | { phase: 'error'; message: string };

const currentYear = String(new Date().getFullYear());

export function FeriadosForm() {
  const [ano, setAno] = useState(currentYear);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getFeriados(ano);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="feriados-form">
      <h3>Feriados nacionais</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="feriados-ano" className="sr-only">
          Ano
        </label>
        <input
          id="feriados-ano"
          type="text"
          inputMode="numeric"
          required
          placeholder="2026"
          value={ano}
          onChange={(event) => setAno(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <ul className="result">
          {state.data.map((feriado) => (
            <li key={feriado.date}>
              <span className="date">{new Date(`${feriado.date}T00:00:00`).toLocaleDateString('pt-BR')}</span>
              <span className="name">{feriado.name}</span>
              {feriado.weekday && <span className="weekday">{feriado.weekday}</span>}
            </li>
          ))}
        </ul>
      )}

      <p className="hint">
        Só feriados nacionais — feriados estaduais/municipais variam por estado/cidade e não têm uma fonte gratuita
        única e confiável. Fonte: BrasilAPI.
      </p>
    </section>
  );
}
