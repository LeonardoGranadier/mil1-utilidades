import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { downloadTextFile } from '../../utils/downloadText';
import { convertYamlJson, type YamlJsonDirection } from '../../utils/yamlJson';
import './devtools-shared.css';

export function YamlJsonForm() {
  const [direction, setDirection] = useState<YamlJsonDirection>('yaml-to-json');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleConvert() {
    const result = convertYamlJson(input, direction);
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
      <h3>YAML ↔ JSON</h3>

      <label htmlFor="yaml-json-direction">Direção</label>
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
        {direction === 'yaml-to-json' ? 'YAML de entrada' : 'JSON de entrada'}
      </label>
      <textarea
        id="yaml-json-input"
        rows={8}
        placeholder={direction === 'yaml-to-json' ? 'chave: valor\nlista:\n  - a\n  - b' : '{"chave":"valor","lista":["a","b"]}'}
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
              onClick={() => downloadTextFile(output, direction === 'yaml-to-json' ? 'convertido.json' : 'convertido.yaml')}
            >
              Baixar
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
