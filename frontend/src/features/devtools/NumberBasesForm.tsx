import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { BASES, formatInBase, groupDigits, MAX_DIGITS, parseInBase, type Base } from '../../utils/numberBases';
import './devtools-shared.css';
import './LookupForm.css';

const TEXT = {
  pt: {
    heading: 'Conversor de bases numéricas',
    base: 'O número está em',
    value: 'Número',
    names: { 2: 'Binário', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' } satisfies Record<Base, string>,
    invalid: `Esse número não existe nessa base. Use só inteiros, com até ${MAX_DIGITS} algarismos.`,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Aceita os prefixos 0x, 0b e 0o. Copiar leva o número sem os espaços.',
  },
  en: {
    heading: 'Number base converter',
    base: 'The number is in',
    value: 'Number',
    names: { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' } satisfies Record<Base, string>,
    invalid: `That number does not exist in this base. Whole numbers only, up to ${MAX_DIGITS} digits.`,
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. Accepts the 0x, 0b and 0o prefixes. Copying leaves out the spaces.',
  },
};

const PLACEHOLDERS: Record<Base, string> = { 2: '1111 1111', 8: '377', 10: '255', 16: 'FF' };

export function NumberBasesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [base, setBase] = useState<Base>(10);
  const [text, setText] = useState('');
  const value = parseInBase(text, base);

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="bases-from">{t.base}</label>
      <select id="bases-from" value={base} onChange={(event) => setBase(Number(event.target.value) as Base)}>
        {BASES.map((item) => (
          <option key={item} value={item}>
            {t.names[item]} ({item})
          </option>
        ))}
      </select>

      <label htmlFor="bases-value">{t.value}</label>
      <input
        id="bases-value"
        type="text"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={PLACEHOLDERS[base]}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      {text.trim() !== '' && value === null && (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      )}
      {value !== null && (
        <div className="result">
          <ul className="copy-list">
            {BASES.map((item) => {
              const output = formatInBase(value, item);
              return (
                <li key={item}>
                  <span>
                    <small>{t.names[item]}</small>
                    {groupDigits(output, item)}
                  </span>
                  <ShareButton key={output} text={output} />
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
