import { useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { HASH_ALGORITHMS, hashText, type HashAlgorithm } from '../../utils/hashText';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Gerador de hash',
    algorithm: 'Algoritmo',
    input: 'Texto de entrada',
    submit: 'Gerar hash',
    hint: 'Via Web Crypto nativa do navegador (sem MD5, removido por ser criptograficamente quebrado) — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Hash generator',
    algorithm: 'Algorithm',
    input: 'Input text',
    submit: 'Generate hash',
    hint: "Uses the browser's own Web Crypto (no MD5, left out because it is cryptographically broken). Nothing is sent to our servers.",
  },
};

export function HashGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      <h3>{t.heading}</h3>

      <label htmlFor="hash-algorithm">{t.algorithm}</label>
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
        {t.input}
      </label>
      <textarea id="hash-input" rows={6} value={input} onChange={(event) => {
          setInput(event.target.value);
          clearOutput();
        }} />

      <div className="devtools-actions">
        <button type="button" onClick={handleGenerate} disabled={!input}>
          {t.submit}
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
        {t.hint}
      </p>
    </section>
  );
}
