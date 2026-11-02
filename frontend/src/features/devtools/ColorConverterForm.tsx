import { useState } from 'react';
import { parseColor, type ParsedColor } from '../../utils/colorConverter';
import './devtools-shared.css';

export function ColorConverterForm() {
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
      <h3>Conversor de cores</h3>

      <label htmlFor="color-input" className="sr-only">
        Cor (HEX, RGB ou HSL)
      </label>
      <input
        id="color-input"
        type="text"
        placeholder="#ff0000, rgb(255 0 0) ou hsl(0, 100%, 50%)"
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          Converter
        </button>
      </div>

      {error && <p className="error">{error}</p>}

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
            <p className="devtools-warning">⚠️ A transparência (alpha) não foi convertida: os valores acima são da cor opaca.</p>
          )}
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
