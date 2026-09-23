import { hslToRgb, toHex } from './colorConverter';

export type PaletteScheme = 'random' | 'complementary' | 'analogous' | 'triadic' | 'monochromatic';

export type PaletteResult = { ok: true; colors: string[] } | { ok: false; error: string };

function hueToHex(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(((h % 360) + 360) % 360, s, l);
  return toHex(r, g, b);
}

/** Gera uma paleta de cores a partir de um esquema de harmonia de cores
 * (roda de cores) — mesma matemática HSL usada no conversor de cores, só
 * variando o hue/saturação/luminosidade conforme o esquema escolhido. */
export function generateColorPalette(scheme: PaletteScheme, baseHue: number): PaletteResult {
  if (baseHue < 0 || baseHue > 360) {
    return { ok: false, error: 'O hue base deve estar entre 0 e 360.' };
  }

  if (scheme === 'random') {
    return { ok: true, colors: Array.from({ length: 5 }, () => hueToHex(Math.random() * 360, 65 + Math.random() * 20, 45 + Math.random() * 15)) };
  }

  if (scheme === 'complementary') {
    return { ok: true, colors: [hueToHex(baseHue, 70, 50), hueToHex(baseHue + 180, 70, 50)] };
  }

  if (scheme === 'analogous') {
    return { ok: true, colors: [-30, -15, 0, 15, 30].map((offset) => hueToHex(baseHue + offset, 70, 50)) };
  }

  if (scheme === 'triadic') {
    return { ok: true, colors: [0, 120, 240].map((offset) => hueToHex(baseHue + offset, 70, 50)) };
  }

  // monochromatic: mesmo hue, variando luminosidade.
  return { ok: true, colors: [20, 35, 50, 65, 80].map((lightness) => hueToHex(baseHue, 60, lightness)) };
}
