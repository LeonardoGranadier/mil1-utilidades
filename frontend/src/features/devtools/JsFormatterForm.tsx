import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { formatJavaScript } from '../../utils/formatJavaScript';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

export function JsFormatterForm() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function run() {
    const result = formatJavaScript(input);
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
      <h3>Formatador de JavaScript</h3>

      <label htmlFor="js-formatter-input" className="sr-only">
        JavaScript de entrada
      </label>
      <textarea
        id="js-formatter-input"
        rows={8}
        placeholder="function f(a,b){return a+b}"
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          Formatar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(output, 'formatado.js')}>
              Baixar .js
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
