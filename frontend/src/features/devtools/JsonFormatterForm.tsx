import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { formatJson } from '../../utils/formatJson';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Formatar/validar JSON',
    input: 'JSON de entrada',
    placeholder: '{"exemplo": true}',
    format: 'Formatar',
    minify: 'Minificar',
    download: 'Baixar .json',
    fileName: 'formatado.json',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Format/validate JSON',
    input: 'JSON input',
    placeholder: '{"example": true}',
    format: 'Format',
    minify: 'Minify',
    download: 'Download .json',
    fileName: 'formatted.json',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function JsonFormatterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function run(mode: 'pretty' | 'minify') {
    const result = formatJson(input, mode);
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

      <label htmlFor="json-formatter-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="json-formatter-input"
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
        <button type="button" onClick={() => run('pretty')} disabled={!input.trim()}>
          {t.format}
        </button>
        <button type="button" onClick={() => run('minify')} disabled={!input.trim()}>
          {t.minify}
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
