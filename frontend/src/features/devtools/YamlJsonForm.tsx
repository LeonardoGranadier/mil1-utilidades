import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { downloadTextFile } from '../../utils/downloadText';
import { convertYamlJson, type YamlJsonDirection } from '../../utils/yamlJson';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'YAML ↔ JSON',
    direction: 'Direção',
    yamlInput: 'YAML de entrada',
    jsonInput: 'JSON de entrada',
    yamlPlaceholder: 'chave: valor\nlista:\n  - a\n  - b',
    jsonPlaceholder: '{"chave":"valor","lista":["a","b"]}',
    submit: 'Converter',
    rounded: '⚠️ Há um número grande demais, que foi arredondado. Para manter todos os dígitos, coloque-o entre aspas.',
    download: 'Baixar',
    fileName: 'convertido',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'YAML ↔ JSON',
    direction: 'Direction',
    yamlInput: 'YAML input',
    jsonInput: 'JSON input',
    yamlPlaceholder: 'key: value\nlist:\n  - a\n  - b',
    jsonPlaceholder: '{"key":"value","list":["a","b"]}',
    submit: 'Convert',
    rounded: '⚠️ One number is too large and was rounded. To keep every digit, put it in quotes.',
    download: 'Download',
    fileName: 'converted',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function YamlJsonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [direction, setDirection] = useState<YamlJsonDirection>('yaml-to-json');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [rounded, setRounded] = useState(false);
  const [error, setError] = useState('');

  function handleConvert() {
    const result = convertYamlJson(input, direction);
    if (result.ok) {
      setOutput(result.output);
      setRounded(result.roundedNumbers === true);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="yaml-json-direction">{t.direction}</label>
      <select
        id="yaml-json-direction"
        value={direction}
        onChange={(event) => {
          setDirection(event.target.value as YamlJsonDirection);
          setOutput('');
          setError('');
        }}
      >
        <option value="yaml-to-json">YAML → JSON</option>
        <option value="json-to-yaml">JSON → YAML</option>
      </select>

      <label htmlFor="yaml-json-input" className="sr-only">
        {direction === 'yaml-to-json' ? t.yamlInput : t.jsonInput}
      </label>
      <textarea
        id="yaml-json-input"
        rows={8}
        placeholder={direction === 'yaml-to-json' ? t.yamlPlaceholder : t.jsonPlaceholder}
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
          {rounded && <p className="devtools-warning">{t.rounded}</p>}
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button
              type="button"
              onClick={() => downloadTextFile(output, `${t.fileName}.${direction === 'yaml-to-json' ? 'json' : 'yaml'}`)}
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
