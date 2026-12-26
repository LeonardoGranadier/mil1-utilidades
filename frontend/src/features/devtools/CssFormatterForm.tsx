import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { formatCss } from '../../utils/formatCss';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Formatador de CSS',
    input: 'CSS de entrada',
    submit: 'Formatar',
    download: 'Baixar .css',
    fileName: 'formatado.css',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'CSS formatter',
    input: 'CSS input',
    submit: 'Format',
    download: 'Download .css',
    fileName: 'formatted.css',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function CssFormatterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function run() {
    const result = formatCss(input);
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

      <label htmlFor="css-formatter-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="css-formatter-input"
        rows={8}
        placeholder="a{color:red}"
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
