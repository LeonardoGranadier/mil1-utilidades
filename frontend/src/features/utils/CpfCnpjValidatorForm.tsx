import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { validateCpfOrCnpj, type DocumentValidationResult } from '../../utils/cpfCnpj';
import './CpfCnpjValidatorForm.css';

const TEXT = {
  pt: {
    heading: 'Validador de CPF e CNPJ',
    label: 'CPF ou CNPJ',
    placeholder: '000.000.000-00 ou 00.000.000/0000-00',
    submit: 'Validar',
    wrongLength: 'Isso não parece um CPF (11 dígitos) nem um CNPJ (14 caracteres).',
    valid: '✓ válido',
    invalid: '✗ inválido',
    hint: 'A validação roda inteira no seu navegador — nenhum número é enviado para nossos servidores.',
  },
  en: {
    heading: 'CPF/CNPJ validator',
    label: 'CPF or CNPJ',
    placeholder: '000.000.000-00 or 00.000.000/0000-00',
    submit: 'Validate',
    wrongLength: 'This does not look like a CPF (11 digits) or a CNPJ (14 characters).',
    valid: '✓ valid',
    invalid: '✗ invalid',
    hint: 'The check runs entirely in your browser. No number is sent to our servers. CPF and CNPJ are the Brazilian tax IDs of people and companies.',
  },
};

/**
 * Validação 100% local (algoritmo de dígito verificador, módulo 11) — sem
 * chamada nenhuma de rede. Nenhum CPF/CNPJ digitado aqui sai do navegador.
 */
export function CpfCnpjValidatorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [result, setResult] = useState<DocumentValidationResult | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(validateCpfOrCnpj(input));
  }

  return (
    <section className="cpf-cnpj-validator-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cpf-cnpj-input" className="sr-only">
          {t.label}
        </label>
        <input
          id="cpf-cnpj-input"
          type="text"
          required
          placeholder={t.placeholder}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit">{t.submit}</button>
      </form>

      {result && result.kind === null && (
        <p className="error">{t.wrongLength}</p>
      )}

      {result && result.kind !== null && (
        <div className={`result ${result.valid ? 'valid' : 'invalid'}`}>
          <strong>
            {result.kind === 'cpf' ? 'CPF' : 'CNPJ'} {result.formatted}
          </strong>
          <span>{result.valid ? t.valid : t.invalid}</span>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
