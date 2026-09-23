import { useState } from 'react';
import { csvToJson, jsonToCsv } from '../../utils/jsonCsv';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

type Direction = 'json-to-csv' | 'csv-to-json';

export function JsonCsvForm() {
  const [direction, setDirection] = useState<Direction>('json-to-csv');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleConvert() {
    setCopied(false);
    const result = direction === 'json-to-csv' ? jsonToCsv(input) : csvToJson(input);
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
      <h3>JSON ↔ CSV</h3>

      <label htmlFor="json-csv-direction">Direção</label>
      <select
        id="json-csv-direction"
        value={direction}
        onChange={(event) => {
          setDirection(event.target.value as Direction);
          setOutput('');
          setError('');
        }}
      >
        <option value="json-to-csv">JSON → CSV</option>
        <option value="csv-to-json">CSV → JSON</option>
      </select>

      <label htmlFor="json-csv-input" className="sr-only">
        {direction === 'json-to-csv' ? 'JSON de entrada' : 'CSV de entrada'}
      </label>
      <textarea
        id="json-csv-input"
        rows={8}
        placeholder={direction === 'json-to-csv' ? '[{"nome":"Ana","idade":30}]' : 'nome,idade\nAna,30'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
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
            <button
              type="button"
              onClick={() => downloadTextFile(output, direction === 'json-to-csv' ? 'convertido.csv' : 'convertido.json')}
            >
              Baixar
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores. CSV não representa estrutura aninhada: use objetos "planos".</p>
    </section>
  );
}
