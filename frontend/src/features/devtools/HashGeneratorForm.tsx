import { useState } from 'react';
import { HASH_ALGORITHMS, hashText, type HashAlgorithm } from '../../utils/hashText';
import './devtools-shared.css';

export function HashGeneratorForm() {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>('SHA-256');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    setCopied(false);
    setOutput(await hashText(input, algorithm));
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
      <h3>Gerador de hash</h3>

      <label htmlFor="hash-algorithm">Algoritmo</label>
      <select id="hash-algorithm" value={algorithm} onChange={(event) => setAlgorithm(event.target.value as HashAlgorithm)}>
        {HASH_ALGORITHMS.map((alg) => (
          <option key={alg} value={alg}>
            {alg}
          </option>
        ))}
      </select>

      <label htmlFor="hash-input" className="sr-only">
        Texto de entrada
      </label>
      <textarea id="hash-input" rows={6} value={input} onChange={(event) => setInput(event.target.value)} />

      <div className="devtools-actions">
        <button type="button" onClick={handleGenerate} disabled={!input}>
          Gerar hash
        </button>
      </div>

      {output && (
        <div className="result">
          <textarea readOnly rows={2} value={output} />
          <div className="devtools-actions">
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      )}

      <p className="hint">
        Via Web Crypto nativa do navegador (sem MD5, removido por ser criptograficamente quebrado) — nada é enviado para
        nossos servidores.
      </p>
    </section>
  );
}
