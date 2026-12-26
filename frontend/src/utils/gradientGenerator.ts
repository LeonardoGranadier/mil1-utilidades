export type GradientType = 'linear' | 'radial';

export type GradientResult = { ok: true; css: string } | { ok: false; error: string; invalidColor?: string };

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Monta uma declaração `linear-gradient`/`radial-gradient` válida a
 * partir de 2+ cores HEX, com paradas espaçadas igualmente. `angle` só se
 * aplica ao linear (radial não tem direção, por definição). */
export function generateGradientCss(type: GradientType, colors: string[], angleDegrees: number): GradientResult {
  if (colors.length < 2) {
    return { ok: false, error: 'Informe pelo menos 2 cores.' };
  }
  if (colors.length > 6) {
    return { ok: false, error: 'No máximo 6 cores.' };
  }
  const invalidColor = colors.find((color) => !HEX_RE.test(color.trim()));
  if (invalidColor) {
    return { ok: false, error: `"${invalidColor}" não é uma cor HEX válida (ex.: #ff0000).`, invalidColor };
  }

  const stops = colors
    .map((color, index) => `${color.trim()} ${Math.round((index / (colors.length - 1)) * 100)}%`)
    .join(', ');

  const css = type === 'linear' ? `linear-gradient(${angleDegrees}deg, ${stops})` : `radial-gradient(circle, ${stops})`;

  return { ok: true, css };
}
