import { useState } from 'react';
import { decodeUrlText, encodeUrlText } from '../../utils/urlEncode';
import './devtools-shared.css';

type Mode = 'encode' | 'decode';

export function UrlEncodeForm() {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleConvert() {
    setCopied(false);
    const result = mode === 'encode' ? encodeUrlText(input) : decodeUrlText(input);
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
      <h3>Codificar/decodificar URL</h3>

      <label htmlFor="url-encode-mode">Modo</label>
      <select
        id="url-encode-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setOutput('');
          setError('');
        }}
      >
        <option value="encode">Codificar</option>
        <option value="decode">Decodificar</option>
      </select>

      <label htmlFor="url-encode-input" className="sr-only">
        Texto de entrada
      </label>
      <textarea id="url-encode-input" rows={4} value={input} onChange={(event) => setInput(event.target.value)} />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {mode === 'encode' ? 'Codificar' : 'Decodificar'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={4} value={output} />
          <div className="devtools-actions">
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
