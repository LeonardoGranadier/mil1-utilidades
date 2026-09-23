import { useState } from 'react';
import { generateColorPalette, type PaletteScheme } from '../../utils/colorPaletteGenerator';
import './ColorPaletteGeneratorForm.css';

const SCHEME_LABELS: Record<PaletteScheme, string> = {
  random: 'Aleatória',
  complementary: 'Complementar',
  analogous: 'Análoga',
  triadic: 'Tríade',
  monochromatic: 'Monocromática',
};

export function ColorPaletteGeneratorForm() {
  const [scheme, setScheme] = useState<PaletteScheme>('analogous');
  const [hue, setHue] = useState(210);
  const [colors, setColors] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  function handleGenerate() {
    const result = generateColorPalette(scheme, hue);
    if (result.ok) {
      setError('');
      setColors(result.colors);
    } else {
      setError(result.error);
      setColors(null);
    }
  }

  async function handleCopy(color: string) {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(color);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="color-palette-generator-form">
      <h3>Gerador de paleta de cores</h3>

      <label htmlFor="palette-scheme">Esquema</label>
      <select id="palette-scheme" value={scheme} onChange={(event) => setScheme(event.target.value as PaletteScheme)}>
        {(Object.keys(SCHEME_LABELS) as PaletteScheme[]).map((key) => (
          <option key={key} value={key}>
            {SCHEME_LABELS[key]}
          </option>
        ))}
      </select>

      {scheme !== 'random' && (
        <>
          <label htmlFor="palette-hue">Matiz base: {hue}°</label>
          <input id="palette-hue" type="range" min={0} max={360} value={hue} onChange={(event) => setHue(Number(event.target.value))} />
        </>
      )}

      <button type="button" onClick={handleGenerate}>
        Gerar paleta
      </button>

      {error && <p className="error">{error}</p>}

      {colors && (
        <div className="result">
          {colors.map((color) => (
            <button key={color} type="button" className="swatch-button" style={{ backgroundColor: color }} onClick={() => handleCopy(color)}>
              <span>{copied === color ? 'Copiado!' : color}</span>
            </button>
          ))}
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — clique numa cor pra copiar o HEX. Nada é enviado para nossos servidores.</p>
    </section>
  );
}
