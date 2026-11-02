import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { csvToJson, jsonToCsv } from '../../utils/jsonCsv';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

type Direction = 'json-to-csv' | 'csv-to-json';

export function JsonCsvForm() {
  const [direction, setDirection] = useState<Direction>('json-to-csv');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleConvert() {
    const result = direction === 'json-to-csv' ? jsonToCsv(input) : csvToJson(input);
    if (result.ok) {
      setOutput(result.output);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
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
            <ShareButton key={output} text={output} />
            <button
              type="button"
              onClick={() => downloadTextFile(output, direction === 'json-to-csv' ? 'convertido.csv' : 'convertido.json')}
            >
              Baixar
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores. Valor aninhado (objeto ou lista) vira texto JSON numa célula. Na leitura, o separador (vírgula, ponto e vírgula ou tab) é detectado sozinho.</p>
    </section>
  );
}
