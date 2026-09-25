import { useState } from 'react';
import { diffText, type DiffLine } from '../../utils/diffText';
import './devtools-shared.css';

export function DiffTextForm() {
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
      <h3>Diff de texto</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="diff-original">Original</label>
          <textarea id="diff-original" rows={8} value={original} onChange={(event) => setOriginal(event.target.value)} />
        </div>
        <div>
          <label htmlFor="diff-modified">Modificado</label>
          <textarea id="diff-modified" rows={8} value={modified} onChange={(event) => setModified(event.target.value)} />
        </div>
      </div>

      <div className="devtools-actions">
        <button type="button" onClick={handleCompare} disabled={!original && !modified}>
          Comparar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {lines && (
        <div className="result">
          {lines.every((line) => line.type === 'equal') ? (
            <p>Os dois textos são idênticos.</p>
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
        Roda inteiro no seu navegador — nada é enviado para nossos servidores. Comparação por linha, no máximo 1000
        linhas por texto.
      </p>
    </section>
  );
}
