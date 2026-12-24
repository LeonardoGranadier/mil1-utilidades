import { canvasToBlob } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';
import { fitInSquare, type StickerFit } from './stickerImage';

const SIZE = 640;

/** Imagem quadrada, com fundo branco, pronta para virar vídeo. Feita aqui
 * porque o navegador já aplica a orientação da foto, e o envio fica pequeno. */
export async function createSquareImage(file: File, fit: StickerFit): Promise<File> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingQuality = 'high';
  const box = fitInSquare(img.naturalWidth, img.naturalHeight, SIZE, fit);
  ctx.drawImage(img, box.x, box.y, box.width, box.height);
  URL.revokeObjectURL(img.src);
  return new File([await canvasToBlob(canvas, 'image/jpeg', 0.92)], 'imagem.jpg', { type: 'image/jpeg' });
}
