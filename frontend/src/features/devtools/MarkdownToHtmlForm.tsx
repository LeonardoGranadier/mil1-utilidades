import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { markdownToHtml } from '../../utils/markdownToHtml';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Markdown → HTML',
    input: 'Markdown de entrada',
    placeholder: '# Título\n\nTexto **negrito**.',
    submit: 'Converter',
    download: 'Baixar .html',
    fileName: 'convertido.html',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. O HTML gerado aparece como texto, não é renderizado nesta página.',
  },
  en: {
    heading: 'Markdown → HTML',
    input: 'Markdown input',
    placeholder: '# Title\n\nSome **bold** text.',
    submit: 'Convert',
    download: 'Download .html',
    fileName: 'converted.html',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. The generated HTML is shown as text and is not rendered on this page.',
  },
};

export function MarkdownToHtmlForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function run() {
    const result = markdownToHtml(input);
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

      <label htmlFor="markdown-to-html-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="markdown-to-html-input"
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

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
