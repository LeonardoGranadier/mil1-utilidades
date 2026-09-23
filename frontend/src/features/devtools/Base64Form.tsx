import { useState } from 'react';
import { decodeBase64, encodeBase64 } from '../../utils/base64';
import './devtools-shared.css';

type Mode = 'encode' | 'decode';

export function Base64Form() {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleConvert() {
    setCopied(false);
    const result = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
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
      <h3>Codificar/decodificar Base64</h3>

      <label htmlFor="base64-mode">Modo</label>
      <select
        id="base64-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setOutput('');
          setError('');
        }}
      >
        <option value="encode">Codificar (texto → Base64)</option>
        <option value="decode">Decodificar (Base64 → texto)</option>
      </select>

      <label htmlFor="base64-input" className="sr-only">
        Texto de entrada
      </label>
      <textarea id="base64-input" rows={6} value={input} onChange={(event) => setInput(event.target.value)} />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {mode === 'encode' ? 'Codificar' : 'Decodificar'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={6} value={output} />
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
