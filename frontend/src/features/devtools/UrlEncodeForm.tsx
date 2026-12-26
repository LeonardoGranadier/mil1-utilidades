import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { decodeUrlText, encodeUrlText } from '../../utils/urlEncode';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

type Mode = 'encode' | 'decode';

const TEXT = {
  pt: {
    heading: 'Codificar/decodificar URL',
    mode: 'Modo',
    encode: 'Codificar',
    decode: 'Decodificar',
    input: 'Texto de entrada',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'URL encode/decode',
    mode: 'Mode',
    encode: 'Encode',
    decode: 'Decode',
    input: 'Input text',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function UrlEncodeForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleConvert() {
    const result = mode === 'encode' ? encodeUrlText(input) : decodeUrlText(input);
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

      <label htmlFor="url-encode-mode">{t.mode}</label>
      <select
        id="url-encode-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setOutput('');
          setError('');
        }}
      >
        <option value="encode">{t.encode}</option>
        <option value="decode">{t.decode}</option>
      </select>

      <label htmlFor="url-encode-input" className="sr-only">
        {t.input}
      </label>
      <textarea id="url-encode-input" rows={4} value={input} onChange={(event) => {
          setInput(event.target.value);
          setOutput('');
          setError('');
        }} />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {t[mode]}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {output && (
        <div className="result">
          <textarea readOnly rows={4} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
