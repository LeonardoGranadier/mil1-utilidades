import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { formatHtml } from '../../utils/formatHtml';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Formatador de HTML',
    input: 'HTML de entrada',
    placeholder: '<div><p>exemplo</p></div>',
    submit: 'Formatar',
    download: 'Baixar .html',
    fileName: 'formatado.html',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'HTML formatter',
    input: 'HTML input',
    placeholder: '<div><p>example</p></div>',
    submit: 'Format',
    download: 'Download .html',
    fileName: 'formatted.html',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function HtmlFormatterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function run() {
    const result = formatHtml(input);
    if (result.ok) {
      setOutput(result.output);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="html-formatter-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="html-formatter-input"
        rows={8}
        placeholder={t.placeholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput('');
          setError('');
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(output, t.fileName)}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
