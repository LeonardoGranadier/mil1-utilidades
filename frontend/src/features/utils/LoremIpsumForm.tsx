import { useState } from 'react';
import { generateLoremIpsum, type LoremUnit } from '../../utils/loremIpsum';
import { downloadTextFile } from '../../utils/downloadText';
import './LoremIpsumForm.css';

export function LoremIpsumForm() {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState('3');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setCopied(false);
    const numCount = Number(count);
    const result = generateLoremIpsum(unit, numCount);
    if (result.ok) {
      setError('');
      setText(result.text);
    } else {
      setError(result.error);
      setText('');
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="lorem-ipsum-form">
      <h3>Gerador de Lorem Ipsum</h3>

      <div className="lorem-ipsum-row">
        <div>
          <label htmlFor="lorem-count">Quantidade</label>
          <input id="lorem-count" type="text" inputMode="numeric" value={count} onChange={(event) => setCount(event.target.value)} />
        </div>
        <div>
          <label htmlFor="lorem-unit">Unidade</label>
          <select id="lorem-unit" value={unit} onChange={(event) => setUnit(event.target.value as LoremUnit)}>
            <option value="words">Palavras</option>
            <option value="sentences">Frases</option>
            <option value="paragraphs">Parágrafos</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={handleGenerate}>
        Gerar
      </button>

      {error && <p className="error">{error}</p>}

      {text && (
        <div className="result">
          <textarea readOnly rows={8} value={text} />
          <div className="lorem-ipsum-actions">
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(text, 'lorem-ipsum.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
