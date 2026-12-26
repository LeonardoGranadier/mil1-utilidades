import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { generateColorPalette, type PaletteScheme } from '../../utils/colorPaletteGenerator';
import './ColorPaletteGeneratorForm.css';

const TEXT = {
  pt: {
    heading: 'Gerador de paleta de cores',
    scheme: 'Esquema',
    schemes: { random: 'Aleatória', complementary: 'Complementar', analogous: 'Análoga', triadic: 'Tríade', monochromatic: 'Monocromática' } satisfies Record<PaletteScheme, string>,
    hue: 'Matiz base',
    submit: 'Gerar paleta',
    error: 'A matiz deve estar entre 0 e 360.',
    copied: 'Copiado!',
    hint: 'Roda inteiro no seu navegador — clique numa cor pra copiar o HEX. Nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Color palette generator',
    scheme: 'Scheme',
    schemes: { random: 'Random', complementary: 'Complementary', analogous: 'Analogous', triadic: 'Triadic', monochromatic: 'Monochromatic' } satisfies Record<PaletteScheme, string>,
    hue: 'Base hue',
    submit: 'Generate palette',
    error: 'The hue must be from 0 to 360.',
    copied: 'Copied!',
    hint: 'Runs entirely in your browser. Click a color to copy its HEX code. Nothing is sent to our servers.',
  },
};

export function ColorPaletteGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setError(t.error);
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
      <h3>{t.heading}</h3>

      <label htmlFor="palette-scheme">{t.scheme}</label>
      <select id="palette-scheme" value={scheme} onChange={(event) => setScheme(event.target.value as PaletteScheme)}>
        {(Object.keys(t.schemes) as PaletteScheme[]).map((key) => (
          <option key={key} value={key}>
            {t.schemes[key]}
          </option>
        ))}
      </select>

      {scheme !== 'random' && (
        <>
          <label htmlFor="palette-hue">{t.hue}: {hue}°</label>
          <input id="palette-hue" type="range" min={0} max={360} value={hue} onChange={(event) => setHue(Number(event.target.value))} />
        </>
      )}

      <button type="button" onClick={handleGenerate}>
        {t.submit}
      </button>

      {error && <p className="error">{error}</p>}

      {colors && (
        <div className="result">
          {colors.map((color) => (
            <button key={color} type="button" className="swatch-button" style={{ backgroundColor: color }} onClick={() => handleCopy(color)}>
              <span>{copied === color ? t.copied : color}</span>
            </button>
          ))}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
