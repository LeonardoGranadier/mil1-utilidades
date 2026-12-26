import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { cronToText } from '../../utils/cronToText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Cron → texto legível',
    expression: 'Expressão cron',
    placeholder: 'Ex.: 0 9 * * 1-5',
    submit: 'Explicar',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Formato padrão de 5 campos: minuto, hora, dia do mês, mês, dia da semana.',
  },
  en: {
    heading: 'Cron → plain text',
    expression: 'Cron expression',
    placeholder: 'E.g. 0 9 * * 1-5',
    submit: 'Explain',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. Standard 5-field format: minute, hour, day of month, month, day of week.',
  },
};

export function CronToTextForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [expression, setExpression] = useState('');
  // Guarda o pedido, não o texto: a explicação acompanha o idioma do site.
  const [submitted, setSubmitted] = useState<string | null>(null);
  const result = submitted === null ? null : cronToText(submitted, language);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(expression);
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cron-expression" className="sr-only">
          {t.expression}
        </label>
        <input
          id="cron-expression"
          type="text"
          required
          placeholder={t.placeholder}
          value={expression}
          onChange={(event) => {
          setExpression(event.target.value);
          setSubmitted(null);
        }}
        />

        <div className="devtools-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {result && !result.ok && <p className="error">{translateDevToolsMessage(language, result.error)}</p>}

      {result?.ok && (
        <div className="result">
          <p>{result.text}</p>
          {result.warnings.map((warning) => (
            <p key={warning} className="devtools-warning">
              ⚠️ {translateDevToolsMessage(language, warning)}
            </p>
          ))}
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
