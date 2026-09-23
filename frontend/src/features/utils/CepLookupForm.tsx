import { useState } from 'react';
import { getCep, type CepResult } from '../../services/utilities';
import './CepLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: CepResult } | { phase: 'error'; message: string };

export function CepLookupForm() {
  const [cep, setCep] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getCep(cep);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="cep-lookup-form">
      <h3>Consulta de CEP</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cep-lookup-input" className="sr-only">
          CEP
        </label>
        <input
          id="cep-lookup-input"
          type="text"
          inputMode="numeric"
          required
          placeholder="00000-000"
          value={cep}
          onChange={(event) => setCep(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p>
            <strong>
              {state.data.street}, {state.data.neighborhood}
            </strong>
          </p>
          <p>
            {state.data.city} - {state.data.state}
          </p>
        </div>
      )}

      <p className="hint">Fonte: BrasilAPI (dados públicos, sem custo).</p>
    </section>
  );
}
