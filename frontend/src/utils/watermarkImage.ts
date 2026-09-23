import { canvasToBlob, safeOutputMimeType } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

/** Marca d'água de texto diagonal semitransparente — mesmo espírito visual
 * da marca d'água de PDF (ADR-009, revisão), adaptado pra `<canvas>`. */
export async function watermarkImage(file: File, text: string): Promise<Blob> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');

  ctx.drawImage(img, 0, 0);

  const fontSize = Math.max(24, Math.round(Math.min(canvas.width, canvas.height) / 8));
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((-30 * Math.PI) / 180);
  ctx.lineWidth = Math.max(1, fontSize / 20);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillText(text, 0, 0);

  return canvasToBlob(canvas, safeOutputMimeType(file.type), 0.92);
}
