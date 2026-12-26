import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { CASE_LABELS, CASE_TYPES, convertCase } from '../../utils/caseConverter';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Conversor de case',
    input: 'Texto de entrada',
    placeholder: 'Ex.: hello_world, HelloWorld, hello-world...',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Case converter',
    input: 'Input text',
    placeholder: 'E.g. hello_world, HelloWorld, hello-world...',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function CaseConverterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');

  const hasInput = input.trim().length > 0;

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="case-converter-input" className="sr-only">
        {t.input}
      </label>
      <input
        id="case-converter-input"
        type="text"
        placeholder={t.placeholder}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      {hasInput && (
        <div className="result">
          <table className="case-table">
            <tbody>
              {CASE_TYPES.map((type) => {
                const output = convertCase(input, type);
                return (
                  <tr key={type}>
                    <th scope="row">{CASE_LABELS[type]}</th>
                    <td>{output}</td>
                    <td>
                      <ShareButton key={output} text={output} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
