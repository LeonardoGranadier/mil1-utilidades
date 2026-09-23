import { useState } from 'react';
import { validateCpfOrCnpj, type DocumentValidationResult } from '../../utils/cpfCnpj';
import './CpfCnpjValidatorForm.css';

/**
 * Validação 100% local (algoritmo de dígito verificador, módulo 11) — sem
 * chamada nenhuma de rede. Nenhum CPF/CNPJ digitado aqui sai do navegador.
 */
export function CpfCnpjValidatorForm() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<DocumentValidationResult | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(validateCpfOrCnpj(input));
  }

  return (
    <section className="cpf-cnpj-validator-form">
      <h3>Validador de CPF e CNPJ</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="cpf-cnpj-input" className="sr-only">
          CPF ou CNPJ
        </label>
        <input
          id="cpf-cnpj-input"
          type="text"
          inputMode="numeric"
          required
          placeholder="000.000.000-00 ou 00.000.000/0000-00"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit">Validar</button>
      </form>

      {result && result.kind === null && (
        <p className="error">Isso não tem 11 dígitos (CPF) nem 14 dígitos (CNPJ).</p>
      )}

      {result && result.kind !== null && (
        <div className={`result ${result.valid ? 'valid' : 'invalid'}`}>
          <strong>
            {result.kind === 'cpf' ? 'CPF' : 'CNPJ'} {result.formatted}
          </strong>
          <span>{result.valid ? '✓ válido' : '✗ inválido'}</span>
        </div>
      )}

      <p className="hint">A validação roda inteira no seu navegador — nenhum número é enviado para nossos servidores.</p>
    </section>
  );
}
