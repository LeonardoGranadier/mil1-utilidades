import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getFeriados, type Feriado } from '../../services/utilities';
import { holidayInEnglish } from '../../utils/publicDataEnglish';
import './FeriadosForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: Feriado[] } | { phase: 'error'; message: string };

const currentYear = String(new Date().getFullYear());

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Feriados nacionais',
    year: 'Ano',
    submit: 'Consultar',
    submitting: 'Consultando…',
    unknownError: 'Erro desconhecido',
    hint: 'Só feriados nacionais — feriados estaduais/municipais variam por estado/cidade e não têm uma fonte gratuita única e confiável. Fonte: BrasilAPI.',
  },
  en: {
    locale: 'en-US',
    heading: 'National holidays',
    year: 'Year',
    submit: 'Look up',
    submitting: 'Looking up…',
    unknownError: 'Unknown error',
    hint: "Only Brazil's national holidays. State and city holidays vary and have no single reliable free source. Source: BrasilAPI.",
  },
};

export function FeriadosForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [ano, setAno] = useState(currentYear);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getFeriados(ano);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="feriados-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="feriados-ano" className="sr-only">
          {t.year}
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
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <ul className="result">
          {state.data.map((feriado) => (
            <li key={feriado.date}>
              <span className="date">{new Date(`${feriado.date}T00:00:00`).toLocaleDateString(t.locale)}</span>
              <span className="name">{language === 'en' ? holidayInEnglish(feriado.name) : feriado.name}</span>
              <span className="weekday">{new Date(`${feriado.date}T00:00:00`).toLocaleDateString(t.locale, { weekday: 'long' })}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
