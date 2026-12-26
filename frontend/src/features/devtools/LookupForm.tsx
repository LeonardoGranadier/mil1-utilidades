import { useState, type ReactNode } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { useLoad } from '../geography/useLoad';
import '../mathfinance/mathfinance-shared.css';
import './devtools-shared.css';
import './LookupForm.css';

const TEXT = {
  pt: {
    submit: 'Consultar',
    loading: 'Consultando…',
    unavailable: 'Não foi possível consultar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
  },
  en: {
    submit: 'Look up',
    loading: 'Looking up…',
    unavailable: 'Could not look it up right now. Check your connection.',
    retry: 'Try again',
  },
};

interface LookupFormProps<T> {
  id: string;
  heading: string;
  label: string;
  placeholder: string;
  invalid: string;
  hint: string;
  /** O que vai para a consulta, ou `null` se o texto não serve. */
  parse: (text: string) => string | null;
  /** Precisa ser uma função fixa, fora do componente. */
  load: (key: string) => Promise<T>;
  children: (data: T, key: string) => ReactNode;
}

/** Miolo das consultas de Dev Tools (ADR-116): um campo, um botão e uma
 * resposta que vem de fora. */
export function LookupForm<T>({ id, heading, label, placeholder, invalid, hint, parse, load, children }: LookupFormProps<T>) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [key, setKey] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const { data, failed, retry } = useLoad(key, load);

  return (
    <section className="devtools-form">
      <h3>{heading}</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const parsed = parse(text);
          setKey(parsed);
          setWrong(parsed === null);
        }}
      >
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="devtools-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {wrong && (
        <p className="error" role="alert">
          {invalid}
        </p>
      )}
      {key && !data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <div className="devtools-actions">
            <button type="button" onClick={retry}>
              {t.retry}
            </button>
          </div>
        </>
      )}
      {key && data && children(data, key)}

      <p className="hint">{hint}</p>
    </section>
  );
}

/** Lista de "nome: valor"; o que não tem valor não aparece. */
export function Facts({ items }: { items: [string, ReactNode, string?][] }) {
  return (
    <dl className="rates-list">
      {items.map(([label, value, detail]) =>
        value === null || value === '' ? null : (
          <div key={label}>
            <dt>
              {label}
              {detail && <small>{detail}</small>}
            </dt>
            <dd>{value}</dd>
          </div>
        ),
      )}
    </dl>
  );
}
