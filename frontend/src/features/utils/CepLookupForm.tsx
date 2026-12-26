import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCep, type CepResult } from '../../services/utilities';
import './CepLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: CepResult } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Consulta de CEP',
    submit: 'Consultar',
    submitting: 'Consultando…',
    unknownError: 'Erro desconhecido',
    hint: 'Fonte: BrasilAPI (dados públicos, sem custo).',
  },
  en: {
    heading: 'CEP lookup',
    submit: 'Look up',
    submitting: 'Looking up…',
    unknownError: 'Unknown error',
    hint: 'CEP is the Brazilian postal code. Source: BrasilAPI (public data, free).',
  },
};

export function CepLookupForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [cep, setCep] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getCep(cep);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="cep-lookup-form">
      <h3>{t.heading}</h3>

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
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          {/* Cidades com um CEP só vêm sem rua nem bairro. */}
          {(state.data.street || state.data.neighborhood) && (
            <p>
              <strong>{[state.data.street, state.data.neighborhood].filter(Boolean).join(', ')}</strong>
            </p>
          )}
          <p>
            {state.data.city} - {state.data.state}
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
