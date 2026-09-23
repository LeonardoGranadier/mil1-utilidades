import { useState } from 'react';
import { generateGradientCss, type GradientType } from '../../utils/gradientGenerator';
import './GradientGeneratorForm.css';

export function GradientGeneratorForm() {
  const [type, setType] = useState<GradientType>('linear');
  const [colors, setColors] = useState(['#6d28d9', '#06b6d4']);
  const [angle, setAngle] = useState(90);
  const [css, setCss] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setCopied(false);
    const result = generateGradientCss(type, colors, angle);
    if (result.ok) {
      setError('');
      setCss(result.css);
    } else {
      setError(result.error);
      setCss('');
    }
  }

  function updateColor(index: number, value: string) {
    setColors((prev) => prev.map((color, i) => (i === index ? value : color)));
  }

  function addColor() {
    if (colors.length < 6) setColors((prev) => [...prev, '#ffffff']);
  }

  function removeColor(index: number) {
    if (colors.length > 2) setColors((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`background: ${css};`);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="gradient-generator-form">
      <h3>Gerador de gradiente CSS</h3>

      <label htmlFor="gradient-type">Tipo</label>
      <select id="gradient-type" value={type} onChange={(event) => setType(event.target.value as GradientType)}>
        <option value="linear">Linear</option>
        <option value="radial">Radial</option>
      </select>

      {type === 'linear' && (
        <>
          <label htmlFor="gradient-angle">Ângulo: {angle}°</label>
          <input id="gradient-angle" type="range" min={0} max={360} value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
        </>
      )}

      <p className="gradient-colors-label">Cores</p>
      {colors.map((color, index) => (
        <div className="gradient-color-row" key={index}>
          <label htmlFor={`gradient-color-${index}`} className="sr-only">
            Cor {index + 1}
          </label>
          <input id={`gradient-color-${index}`} type="text" value={color} onChange={(event) => updateColor(index, event.target.value)} />
          {colors.length > 2 && (
            <button type="button" onClick={() => removeColor(index)} aria-label={`Remover cor ${index + 1}`}>
              ✕
            </button>
          )}
        </div>
      ))}
      {colors.length < 6 && (
        <button type="button" onClick={addColor}>
          + Adicionar cor
        </button>
      )}

      <div className="gradient-actions">
        <button type="button" onClick={handleGenerate}>
          Gerar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {css && (
        <div className="result">
          <div className="gradient-preview" style={{ background: css }} />
          <code>{css}</code>
          <button type="button" onClick={handleCopy}>
            {copied ? 'Copiado!' : 'Copiar CSS'}
          </button>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
