import { useState } from 'react';
import { formatHtml } from '../../utils/formatHtml';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

export function HtmlFormatterForm() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function run() {
    setCopied(false);
    const result = formatHtml(input);
    if (result.ok) {
      setOutput(result.output);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="devtools-form">
      <h3>Formatador de HTML</h3>

      <label htmlFor="html-formatter-input" className="sr-only">
        HTML de entrada
      </label>
      <textarea
        id="html-formatter-input"
        rows={8}
        placeholder="<div><p>exemplo</p></div>"
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          Formatar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(output, 'formatado.html')}>
              Baixar .html
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
