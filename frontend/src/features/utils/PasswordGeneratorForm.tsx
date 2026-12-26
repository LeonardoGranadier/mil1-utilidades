import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { generatePassword } from '../../utils/passwordGenerator';
import './PasswordGeneratorForm.css';

const TEXT = {
  pt: {
    heading: 'Gerador de senha',
    length: 'Comprimento',
    lowercase: 'Letras minúsculas (a-z)',
    uppercase: 'Letras maiúsculas (A-Z)',
    numbers: 'Números (0-9)',
    symbols: 'Símbolos (!@#$...)',
    submit: 'Gerar senha',
    noType: 'Selecione pelo menos um tipo de caractere.',
    result: 'Senha gerada',
    hintStart: 'Gerada com',
    hintMiddle: '(aleatoriedade segura, não',
    hintEnd: ') — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Password generator',
    length: 'Length',
    lowercase: 'Lowercase letters (a-z)',
    uppercase: 'Uppercase letters (A-Z)',
    numbers: 'Numbers (0-9)',
    symbols: 'Symbols (!@#$...)',
    submit: 'Generate password',
    noType: 'Choose at least one type of character.',
    result: 'Generated password',
    hintStart: 'Generated with',
    hintMiddle: '(secure randomness, not',
    hintEnd: '). Nothing is sent to our servers.',
  },
};

export function PasswordGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [length, setLength] = useState(16);
  const [lowercase, setLowercase] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleGenerate() {
    const result = generatePassword({ length, lowercase, uppercase, numbers, symbols });
    if (result.ok) {
      setError('');
      setPassword(result.password);
    } else {
      // Com os limites do controle de comprimento, este é o único erro possível.
      setError(t.noType);
      setPassword('');
    }
  }

  return (
    <section className="password-generator-form">
      <h3>{t.heading}</h3>

      <label htmlFor="password-length">{t.length}: {length}</label>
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
          {t.lowercase}
        </label>
        <label>
          <input type="checkbox" checked={uppercase} onChange={(event) => setUppercase(event.target.checked)} />
          {t.uppercase}
        </label>
        <label>
          <input type="checkbox" checked={numbers} onChange={(event) => setNumbers(event.target.checked)} />
          {t.numbers}
        </label>
        <label>
          <input type="checkbox" checked={symbols} onChange={(event) => setSymbols(event.target.checked)} />
          {t.symbols}
        </label>
      </div>

      <button type="button" onClick={handleGenerate}>
        {t.submit}
      </button>

      {error && <p className="error">{error}</p>}

      {password && (
        <div className="result">
          <input type="text" readOnly value={password} aria-label={t.result} />
          <ShareButton key={password} text={password} />
        </div>
      )}

      <p className="hint">
        {t.hintStart} <code>crypto.getRandomValues</code> {t.hintMiddle} <code>Math.random</code>
        {t.hintEnd}
      </p>
    </section>
  );
}
