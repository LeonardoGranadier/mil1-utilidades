import { useState } from 'react';
import { formatJson } from '../../utils/formatJson';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

export function JsonFormatterForm() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function run(mode: 'pretty' | 'minify') {
    setCopied(false);
    const result = formatJson(input, mode);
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
      <h3>Formatar/validar JSON</h3>

      <label htmlFor="json-formatter-input" className="sr-only">
        JSON de entrada
      </label>
      <textarea
        id="json-formatter-input"
        rows={8}
        placeholder='{"exemplo": true}'
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={() => run('pretty')} disabled={!input.trim()}>
          Formatar
        </button>
        <button type="button" onClick={() => run('minify')} disabled={!input.trim()}>
          Minificar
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
            <button type="button" onClick={() => downloadTextFile(output, 'formatado.json')}>
              Baixar .json
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
