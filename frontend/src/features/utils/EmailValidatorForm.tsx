import { useState } from 'react';
import { isValidEmailFormat } from '../../utils/emailFormat';
import './EmailValidatorForm.css';

export function EmailValidatorForm() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<boolean | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(isValidEmailFormat(email));
  }

  return (
    <section className="email-validator-form">
      <h3>Validador de e-mail</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email-validator-input" className="sr-only">
          E-mail
        </label>
        <input
          id="email-validator-input"
          type="text"
          required
          placeholder="nome@exemplo.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit">Validar</button>
      </form>

      {result !== null && (
        <div className={`result ${result ? 'valid' : 'invalid'}`}>
          <span>{result ? '✓ formato válido' : '✗ formato inválido'}</span>
        </div>
      )}

      <p className="hint">
        Só verifica o <strong>formato</strong> do endereço (sintaxe) — não checa se a caixa postal existe de
        verdade. Roda inteiro no seu navegador, nenhum e-mail é enviado para nossos servidores.
      </p>
    </section>
  );
}
