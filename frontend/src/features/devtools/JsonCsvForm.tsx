import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { csvToJson, jsonToCsv } from '../../utils/jsonCsv';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

type Direction = 'json-to-csv' | 'csv-to-json';

const TEXT = {
  pt: {
    heading: 'JSON ↔ CSV',
    direction: 'Direção',
    jsonInput: 'JSON de entrada',
    csvInput: 'CSV de entrada',
    jsonPlaceholder: '[{"nome":"Ana","idade":30}]',
    csvPlaceholder: 'nome,idade\nAna,30',
    submit: 'Converter',
    download: 'Baixar',
    fileName: 'convertido',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Valor aninhado (objeto ou lista) vira texto JSON numa célula. Na leitura, o separador (vírgula, ponto e vírgula ou tab) é detectado sozinho.',
  },
  en: {
    heading: 'JSON ↔ CSV',
    direction: 'Direction',
    jsonInput: 'JSON input',
    csvInput: 'CSV input',
    jsonPlaceholder: '[{"name":"Ana","age":30}]',
    csvPlaceholder: 'name,age\nAna,30',
    submit: 'Convert',
    download: 'Download',
    fileName: 'converted',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. A nested value (object or list) becomes JSON text in one cell. When reading, the separator (comma, semicolon or tab) is detected automatically.',
  },
};

export function JsonCsvForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      <h3>{t.heading}</h3>

      <label htmlFor="json-csv-direction">{t.direction}</label>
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
        {direction === 'json-to-csv' ? t.jsonInput : t.csvInput}
      </label>
      <textarea
        id="json-csv-input"
        rows={8}
        placeholder={direction === 'json-to-csv' ? t.jsonPlaceholder : t.csvPlaceholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput('');
          setError('');
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button
              type="button"
              onClick={() => downloadTextFile(output, `${t.fileName}.${direction === 'json-to-csv' ? 'csv' : 'json'}`)}
            >
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
