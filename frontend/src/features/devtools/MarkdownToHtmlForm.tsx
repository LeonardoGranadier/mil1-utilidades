import { useState } from 'react';
import { markdownToHtml } from '../../utils/markdownToHtml';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

export function MarkdownToHtmlForm() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function run() {
    setCopied(false);
    const result = markdownToHtml(input);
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
      <h3>Markdown → HTML</h3>

      <label htmlFor="markdown-to-html-input" className="sr-only">
        Markdown de entrada
      </label>
      <textarea
        id="markdown-to-html-input"
        rows={8}
        placeholder={'# Título\n\nTexto **negrito**.'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          Converter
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
            <button type="button" onClick={() => downloadTextFile(output, 'convertido.html')}>
              Baixar .html
            </button>
          </div>
        </div>
      )}

      <p className="hint">
        Roda inteiro no seu navegador — nada é enviado para nossos servidores. O HTML gerado aparece como texto, não é
        renderizado nesta página.
      </p>
    </section>
  );
}
