import { canvasToBlob, safeOutputMimeType } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

export async function cropImage(file: File, x: number, y: number, width: number, height: number): Promise<Blob> {
  const img = await loadImageFile(file);

  if (x < 0 || y < 0 || width < 1 || height < 1 || x + width > img.naturalWidth || y + height > img.naturalHeight) {
    throw new Error('A área de corte precisa estar dentro dos limites da imagem original.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');
  ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

  return canvasToBlob(canvas, safeOutputMimeType(file.type), 0.92);
}
