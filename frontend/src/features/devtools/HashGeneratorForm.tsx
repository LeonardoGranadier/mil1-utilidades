import { useRef, useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { HASH_ALGORITHMS, hashText, type HashAlgorithm } from '../../utils/hashText';
import './devtools-shared.css';

export function HashGeneratorForm() {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>('SHA-256');
  const [output, setOutput] = useState('');
  // O hash some quando o texto ou o algoritmo mudam: antes ficava na tela o
  // hash da entrada anterior, fácil de copiar errado (ADR-089). O contador
  // descarta um resultado que chega depois de uma mudança.
  const requestRef = useRef(0);

  function clearOutput() {
    requestRef.current++;
    setOutput('');
  }

  async function handleGenerate() {
    const request = ++requestRef.current;
    const hash = await hashText(input, algorithm);
    if (request === requestRef.current) setOutput(hash);
  }

  return (
    <section className="devtools-form">
      <h3>Gerador de hash</h3>

      <label htmlFor="hash-algorithm">Algoritmo</label>
      <select id="hash-algorithm" value={algorithm} onChange={(event) => {
          setAlgorithm(event.target.value as HashAlgorithm);
          clearOutput();
        }}>
        {HASH_ALGORITHMS.map((alg) => (
          <option key={alg} value={alg}>
            {alg}
          </option>
        ))}
      </select>

      <label htmlFor="hash-input" className="sr-only">
        Texto de entrada
      </label>
      <textarea id="hash-input" rows={6} value={input} onChange={(event) => {
          setInput(event.target.value);
          clearOutput();
        }} />

      <div className="devtools-actions">
        <button type="button" onClick={handleGenerate} disabled={!input}>
          Gerar hash
        </button>
      </div>

      {output && (
        <div className="result">
          <textarea readOnly rows={2} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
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
