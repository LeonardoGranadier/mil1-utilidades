import { canvasToBlob } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

export type ImageOutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

/** `quality` só vale para JPEG/WebP (0-1) — PNG é sempre sem perda, o
 * parâmetro é ignorado nesse caso pelo próprio `canvas.toBlob`. */
export async function convertCompressImage(file: File, format: ImageOutputFormat, quality: number): Promise<Blob> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');
  ctx.drawImage(img, 0, 0);
  return canvasToBlob(canvas, format, quality);
}
