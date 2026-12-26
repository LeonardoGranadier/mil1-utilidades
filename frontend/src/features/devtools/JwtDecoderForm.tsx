import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { decodeJwt } from '../../utils/decodeJwt';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Decodificador de JWT',
    input: 'Token JWT',
    submit: 'Decodificar',
    only: 'Só decodifica — ',
    unverified: 'não verifica a assinatura',
    hint: ' (isso exigiria a chave secreta/pública). Um token decodificado aqui pode ter sido adulterado; não use isto para validar autenticidade. Nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'JWT decoder',
    input: 'JWT token',
    submit: 'Decode',
    only: 'It only decodes and ',
    unverified: 'does not verify the signature',
    hint: ' (that would need the secret/public key). A token decoded here may have been tampered with, so do not use this to check authenticity. Nothing is sent to our servers.',
  },
};

export function JwtDecoderForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [header, setHeader] = useState('');
  const [payload, setPayload] = useState('');
  const [error, setError] = useState('');

  function handleDecode() {
    const result = decodeJwt(input);
    if (result.ok) {
      setHeader(result.header);
      setPayload(result.payload);
      setError('');
    } else {
      setHeader('');
      setPayload('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="jwt-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="jwt-input"
        rows={4}
        placeholder="eyJhbGciOiJIUzI1NiIs..."
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setHeader('');
          setPayload('');
          setError('');
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleDecode} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {header && (
        <div className="result">
          <label htmlFor="jwt-header">Header</label>
          <textarea id="jwt-header" readOnly rows={4} value={header} />

          <label htmlFor="jwt-payload">Payload</label>
          <textarea id="jwt-payload" readOnly rows={8} value={payload} />
        </div>
      )}

      <p className="hint">
        {t.only}
        <strong>{t.unverified}</strong>
        {t.hint}
      </p>
    </section>
  );
}
