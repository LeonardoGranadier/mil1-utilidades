import { useState } from 'react';
import { generatePassword } from '../../utils/passwordGenerator';
import './PasswordGeneratorForm.css';

export function PasswordGeneratorForm() {
  const [length, setLength] = useState(16);
  const [lowercase, setLowercase] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setCopied(false);
    const result = generatePassword({ length, lowercase, uppercase, numbers, symbols });
    if (result.ok) {
      setError('');
      setPassword(result.password);
    } else {
      setError(result.error);
      setPassword('');
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="password-generator-form">
      <h3>Gerador de senha</h3>

      <label htmlFor="password-length">Comprimento: {length}</label>
      <input
        id="password-length"
        type="range"
        min={4}
        max={64}
        value={length}
        onChange={(event) => setLength(Number(event.target.value))}
      />

      <div className="password-options">
        <label>
          <input type="checkbox" checked={lowercase} onChange={(event) => setLowercase(event.target.checked)} />
          Letras minúsculas (a-z)
        </label>
        <label>
          <input type="checkbox" checked={uppercase} onChange={(event) => setUppercase(event.target.checked)} />
          Letras maiúsculas (A-Z)
        </label>
        <label>
          <input type="checkbox" checked={numbers} onChange={(event) => setNumbers(event.target.checked)} />
          Números (0-9)
        </label>
        <label>
          <input type="checkbox" checked={symbols} onChange={(event) => setSymbols(event.target.checked)} />
          Símbolos (!@#$...)
        </label>
      </div>

      <button type="button" onClick={handleGenerate}>
        Gerar senha
      </button>

      {error && <p className="error">{error}</p>}

      {password && (
        <div className="result">
          <input type="text" readOnly value={password} aria-label="Senha gerada" />
          <button type="button" onClick={handleCopy}>
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      )}

      <p className="hint">
        Gerada com <code>crypto.getRandomValues</code> (aleatoriedade segura, não <code>Math.random</code>) — nada é enviado
        para nossos servidores.
      </p>
    </section>
  );
}
