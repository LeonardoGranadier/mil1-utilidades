import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { generateGradientCss, type GradientType } from '../../utils/gradientGenerator';
import './GradientGeneratorForm.css';

const TEXT = {
  pt: {
    heading: 'Gerador de gradiente CSS',
    type: 'Tipo',
    angle: 'Ângulo',
    colors: 'Cores',
    color: (index: number) => `Cor ${index}`,
    remove: (index: number) => `Remover cor ${index}`,
    add: '+ Adicionar cor',
    submit: 'Gerar',
    error: (color: string) => `"${color}" não é uma cor HEX válida (ex.: #ff0000).`,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'CSS gradient generator',
    type: 'Type',
    angle: 'Angle',
    colors: 'Colors',
    color: (index: number) => `Color ${index}`,
    remove: (index: number) => `Remove color ${index}`,
    add: '+ Add color',
    submit: 'Generate',
    error: (color: string) => `"${color}" is not a valid HEX color (e.g. #ff0000).`,
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function GradientGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [type, setType] = useState<GradientType>('linear');
  const [colors, setColors] = useState(['#6d28d9', '#06b6d4']);
  const [angle, setAngle] = useState(90);
  const [css, setCss] = useState('');
  const [error, setError] = useState('');

  function handleGenerate() {
    const result = generateGradientCss(type, colors, angle);
    if (result.ok) {
      setError('');
      setCss(result.css);
    } else {
      // O formulário já limita de 2 a 6 cores: só resta cor inválida.
      setError(t.error(result.invalidColor ?? ''));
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

  return (
    <section className="gradient-generator-form">
      <h3>{t.heading}</h3>

      <label htmlFor="gradient-type">{t.type}</label>
      <select id="gradient-type" value={type} onChange={(event) => setType(event.target.value as GradientType)}>
        <option value="linear">Linear</option>
        <option value="radial">Radial</option>
      </select>

      {type === 'linear' && (
        <>
          <label htmlFor="gradient-angle">{t.angle}: {angle}°</label>
          <input id="gradient-angle" type="range" min={0} max={360} value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
        </>
      )}

      <p className="gradient-colors-label">{t.colors}</p>
      {colors.map((color, index) => (
        <div className="gradient-color-row" key={index}>
          <label htmlFor={`gradient-color-${index}`} className="sr-only">
            {t.color(index + 1)}
          </label>
          <input id={`gradient-color-${index}`} type="text" value={color} onChange={(event) => updateColor(index, event.target.value)} />
          {colors.length > 2 && (
            <button type="button" onClick={() => removeColor(index)} aria-label={t.remove(index + 1)}>
              ✕
            </button>
          )}
        </div>
      ))}
      {colors.length < 6 && (
        <button type="button" onClick={addColor}>
          {t.add}
        </button>
      )}

      <div className="gradient-actions">
        <button type="button" onClick={handleGenerate}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {css && (
        <div className="result">
          <div className="gradient-preview" style={{ background: css }} />
          <code>{css}</code>
          <ShareButton key={css} text={`background: ${css};`} />
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
