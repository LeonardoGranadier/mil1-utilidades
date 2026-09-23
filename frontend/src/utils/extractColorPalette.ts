import { loadImageFile } from './loadImageFile';

export interface PaletteColor {
  hex: string;
  percent: number;
}

const SAMPLE_SIZE = 100;

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.min(255, Math.max(0, v)).toString(16).padStart(2, '0')).join('')}`;
}

/** Extrai as cores predominantes de uma imagem — desenha numa amostra
 * pequena (100×100, não a imagem inteira, só pra performance) e conta
 * pixels por cor "quantizada" (arredondada pra múltiplos de 16, senão
 * cada pixel viraria sua própria cor única por causa de antialiasing). */
export async function extractColorPalette(file: File, colorCount = 6): Promise<PaletteColor[]> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');
  ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

  const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const counts = new Map<string, number>();
  let totalPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 128) continue; // ignora pixels majoritariamente transparentes
    const r = Math.round(data[i] / 16) * 16;
    const g = Math.round(data[i + 1] / 16) * 16;
    const b = Math.round(data[i + 2] / 16) * 16;
    const hex = rgbToHex(r, g, b);
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
    totalPixels += 1;
  }

  if (totalPixels === 0) {
    return [];
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, colorCount)
    .map(([hex, count]) => ({ hex, percent: Math.round((count / totalPixels) * 100) }));
}
