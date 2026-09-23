import { canvasToBlob, safeOutputMimeType } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

/** Redimensiona uma imagem para `width`×`height` exatos (sem manter
 * proporção sozinho — quem chama decide isso antes, ver ResizeImageForm).
 * Roda inteiro no navegador via `<canvas>`. */
export async function resizeImage(file: File, width: number, height: number): Promise<Blob> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');
  ctx.drawImage(img, 0, 0, width, height);
  return canvasToBlob(canvas, safeOutputMimeType(file.type), 0.92);
}
