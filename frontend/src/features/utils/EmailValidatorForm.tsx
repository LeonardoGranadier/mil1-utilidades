import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { isValidEmailFormat } from '../../utils/emailFormat';
import './EmailValidatorForm.css';

const TEXT = {
  pt: {
    heading: 'Validador de e-mail',
    label: 'E-mail',
    placeholder: 'nome@exemplo.com',
    submit: 'Validar',
    valid: '✓ formato válido',
    invalid: '✗ formato inválido',
    hint: 'Só verifica o formato do endereço (sintaxe) — não checa se a caixa postal existe de verdade. Roda inteiro no seu navegador, nenhum e-mail é enviado para nossos servidores.',
  },
  en: {
    heading: 'Email validator',
    label: 'Email',
    placeholder: 'name@example.com',
    submit: 'Validate',
    valid: '✓ valid format',
    invalid: '✗ invalid format',
    hint: 'Only checks the format of the address (its syntax), not whether the mailbox really exists. Runs entirely in your browser. No email is sent to our servers.',
  },
};

export function EmailValidatorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<boolean | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(isValidEmailFormat(email));
  }

  return (
    <section className="email-validator-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email-validator-input" className="sr-only">
          {t.label}
        </label>
        <input
          id="email-validator-input"
          type="text"
          required
          placeholder={t.placeholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit">{t.submit}</button>
      </form>

      {result !== null && (
        <div className={`result ${result ? 'valid' : 'invalid'}`}>
          <span>{result ? t.valid : t.invalid}</span>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
