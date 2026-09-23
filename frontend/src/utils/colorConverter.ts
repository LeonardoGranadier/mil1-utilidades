export interface ParsedColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

export type ColorConversionResult = { ok: true; color: ParsedColor } | { ok: false; error: string };

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }

  const delta = max - min;
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / delta) % 6;
  else if (max === gn) h = (bn - rn) / delta + 2;
  else h = (rn - gn) / delta + 4;
  h *= 60;
  if (h < 0) h += 360;

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

/** Exportado pra reaproveitar no gerador de paletas (`colorPaletteGenerator.ts`)
 * — mesma matemática de conversão de espaço de cor, sem duplicar. */
export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

export function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function buildColor(r: number, g: number, b: number): ParsedColor {
  return { hex: toHex(r, g, b), rgb: { r, g, b }, hsl: rgbToHsl(r, g, b) };
}

/** Aceita HEX (`#fff`/`#ffffff`), `rgb(r, g, b)` ou `hsl(h, s%, l%)` e
 * devolve a cor nos três formatos — sem dependência, só matemática de
 * conversão de espaço de cor (fórmulas padrão RGB↔HSL). */
export function parseColor(input: string): ColorConversionResult {
  const trimmed = input.trim();

  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (hexMatch) {
    const hex = hexMatch[1].length === 3 ? hexMatch[1].split('').map((c) => c + c).join('') : hexMatch[1];
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return { ok: true, color: buildColor(r, g, b) };
  }

  const rgbMatch = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)$/i.exec(trimmed);
  if (rgbMatch) {
    const [r, g, b] = rgbMatch.slice(1, 4).map(Number);
    if ([r, g, b].some((v) => v > 255)) {
      return { ok: false, error: 'Valores de RGB devem estar entre 0 e 255.' };
    }
    return { ok: true, color: buildColor(r, g, b) };
  }

  const hslMatch = /^hsla?\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*[\d.]+\s*)?\)$/i.exec(trimmed);
  if (hslMatch) {
    const [h, s, l] = hslMatch.slice(1, 4).map(Number);
    if (h > 360 || s > 100 || l > 100) {
      return { ok: false, error: 'Hue deve estar entre 0-360, saturação/luminosidade entre 0-100%.' };
    }
    const { r, g, b } = hslToRgb(h, s, l);
    return { ok: true, color: buildColor(r, g, b) };
  }

  return { ok: false, error: 'Formato não reconhecido. Use HEX (#RRGGBB), rgb(r, g, b) ou hsl(h, s%, l%).' };
}
