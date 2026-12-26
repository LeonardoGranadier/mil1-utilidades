import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { diffText, type DiffLine } from '../../utils/diffText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Diff de texto',
    original: 'Original',
    modified: 'Modificado',
    submit: 'Comparar',
    identical: 'Os dois textos são idênticos.',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Comparação por linha, no máximo 1000 linhas por texto.',
  },
  en: {
    heading: 'Text diff',
    original: 'Original',
    modified: 'Modified',
    submit: 'Compare',
    identical: 'The two texts are identical.',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. Compared line by line, up to 1000 lines per text.',
  },
};

export function DiffTextForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [lines, setLines] = useState<DiffLine[] | null>(null);
  const [error, setError] = useState('');

  function handleCompare() {
    const result = diffText(original, modified);
    if (result.ok) {
      setLines(result.lines);
      setError('');
    } else {
      setLines(null);
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="diff-original">{t.original}</label>
          <textarea id="diff-original" rows={8} value={original} onChange={(event) => {
          setOriginal(event.target.value);
          setLines(null);
          setError('');
        }} />
        </div>
        <div>
          <label htmlFor="diff-modified">{t.modified}</label>
          <textarea id="diff-modified" rows={8} value={modified} onChange={(event) => {
          setModified(event.target.value);
          setLines(null);
          setError('');
        }} />
        </div>
      </div>

      <div className="devtools-actions">
        <button type="button" onClick={handleCompare} disabled={!original && !modified}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {lines && (
        <div className="result">
          {lines.every((line) => line.type === 'equal') ? (
            <p>{t.identical}</p>
          ) : (
            <pre className="diff-output">
              {lines.map((line, index) => (
                <div key={index} className={`diff-line diff-line-${line.type}`}>
                  <span className="diff-marker">{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}</span>
                  {line.text}
                </div>
              ))}
            </pre>
          )}
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
