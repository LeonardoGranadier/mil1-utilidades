import { canvasToBlob, safeOutputMimeType } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

export type ImageRotation = 0 | 90 | 180 | 270;

export async function rotateFlipImage(
  file: File,
  rotation: ImageRotation,
  flipHorizontal: boolean,
  flipVertical: boolean,
): Promise<Blob> {
  const img = await loadImageFile(file);
  const swapDimensions = rotation === 90 || rotation === 270;
  const width = swapDimensions ? img.naturalHeight : img.naturalWidth;
  const height = swapDimensions ? img.naturalWidth : img.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar essa imagem.');

  ctx.translate(width / 2, height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  return canvasToBlob(canvas, safeOutputMimeType(file.type), 0.92);
}
