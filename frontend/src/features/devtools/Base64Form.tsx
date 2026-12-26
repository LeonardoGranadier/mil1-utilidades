import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { decodeBase64, encodeBase64 } from '../../utils/base64';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

type Mode = 'encode' | 'decode';

const TEXT = {
  pt: {
    heading: 'Codificar/decodificar Base64',
    mode: 'Modo',
    encode: 'Codificar',
    decode: 'Decodificar',
    input: 'Texto de entrada',
    encodeOption: 'Codificar (texto → Base64)',
    decodeOption: 'Decodificar (Base64 → texto)',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Base64',
    mode: 'Mode',
    encode: 'Encode',
    decode: 'Decode',
    input: 'Input text',
    encodeOption: 'Encode (text → Base64)',
    decodeOption: 'Decode (Base64 → text)',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function Base64Form() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleConvert() {
    const result = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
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

      <label htmlFor="base64-mode">{t.mode}</label>
      <select
        id="base64-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setOutput('');
          setError('');
        }}
      >
        <option value="encode">{t.encodeOption}</option>
        <option value="decode">{t.decodeOption}</option>
      </select>

      <label htmlFor="base64-input" className="sr-only">
        {t.input}
      </label>
      <textarea id="base64-input" rows={6} value={input} onChange={(event) => {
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
          <textarea readOnly rows={6} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
