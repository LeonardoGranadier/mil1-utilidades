import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { parseColor, type ParsedColor } from '../../utils/colorConverter';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Conversor de cores',
    input: 'Cor (HEX, RGB ou HSL)',
    placeholder: '#ff0000, rgb(255 0 0) ou hsl(0, 100%, 50%)',
    submit: 'Converter',
    alpha: '⚠️ A transparência (alpha) não foi convertida: os valores acima são da cor opaca.',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Color converter',
    input: 'Color (HEX, RGB or HSL)',
    placeholder: '#ff0000, rgb(255 0 0) or hsl(0, 100%, 50%)',
    submit: 'Convert',
    alpha: '⚠️ Transparency (alpha) was not converted: the values above are for the opaque color.',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function ColorConverterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [color, setColor] = useState<ParsedColor | null>(null);
  const [alphaIgnored, setAlphaIgnored] = useState(false);
  const [error, setError] = useState('');

  function handleConvert() {
    const result = parseColor(input);
    if (result.ok) {
      setColor(result.color);
      setAlphaIgnored(result.alphaIgnored);
      setError('');
    } else {
      setColor(null);
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="color-input" className="sr-only">
        {t.input}
      </label>
      <input
        id="color-input"
        type="text"
        placeholder={t.placeholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setColor(null);
          setError('');
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {color && (
        <div className="result">
          <p>
            <span className="swatch" style={{ backgroundColor: color.hex }} aria-hidden="true" />
            <strong>{color.hex}</strong>
          </p>
          <p>
            RGB: rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
          </p>
          <p>
            HSL: hsl({color.hsl.h}, {color.hsl.s}%, {color.hsl.l}%)
          </p>
          {alphaIgnored && (
            <p className="devtools-warning">{t.alpha}</p>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
