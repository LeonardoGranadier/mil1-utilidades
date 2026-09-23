import { useState } from 'react';
import { decodeJwt } from '../../utils/decodeJwt';
import './devtools-shared.css';

export function JwtDecoderForm() {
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
      <h3>Decodificador de JWT</h3>

      <label htmlFor="jwt-input" className="sr-only">
        Token JWT
      </label>
      <textarea
        id="jwt-input"
        rows={4}
        placeholder="eyJhbGciOiJIUzI1NiIs..."
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleDecode} disabled={!input.trim()}>
          Decodificar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {header && (
        <div className="result">
          <label htmlFor="jwt-header">Header</label>
          <textarea id="jwt-header" readOnly rows={4} value={header} />

          <label htmlFor="jwt-payload">Payload</label>
          <textarea id="jwt-payload" readOnly rows={8} value={payload} />
        </div>
      )}

      <p className="hint">
        Só decodifica — <strong>não verifica a assinatura</strong> (isso exigiria a chave secreta/pública). Um token
        decodificado aqui pode ter sido adulterado; não use isto para validar autenticidade. Nada é enviado para nossos servidores.
      </p>
    </section>
  );
}
