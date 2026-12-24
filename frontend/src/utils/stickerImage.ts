import { canvasToBlob } from './canvasToBlob';
import { loadImageFile } from './loadImageFile';

export const STICKER_SIZE = 512;
/** Limite do WhatsApp para figurinha parada. */
export const STICKER_MAX_BYTES = 100 * 1024;

export type StickerFit = 'contain' | 'cover';
export class StickerError extends Error {
  readonly code: 'unsupported' | 'too-large';
  constructor(code: 'unsupported' | 'too-large') {
    super(code);
    this.code = code;
  }
}

/** Retângulo onde a imagem é desenhada dentro de um quadrado de lado `size`. */
export function fitInSquare(width: number, height: number, size: number, fit: StickerFit, margin = 0) {
  const area = size - margin * 2;
  const scale = (fit === 'contain' ? Math.min : Math.max)(area / width, area / height);
  const w = width * scale;
  const h = height * scale;
  return { x: (size - w) / 2, y: (size - h) / 2, width: w, height: h };
}

/** Baixa a qualidade até caber no limite. */
export async function encodeUnderLimit(
  encode: (quality: number) => Promise<Blob>,
  maxBytes = STICKER_MAX_BYTES,
): Promise<Blob> {
  for (const quality of [0.92, 0.8, 0.65, 0.5, 0.35, 0.2, 0.1]) {
    const blob = await encode(quality);
    // O Safari não grava WebP: devolve PNG sem avisar.
    if (blob.type !== 'image/webp') throw new StickerError('unsupported');
    if (blob.size <= maxBytes) return blob;
  }
  throw new StickerError('too-large');
}

export async function createSticker(file: File, fit: StickerFit): Promise<Blob> {
  const img = await loadImageFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = STICKER_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.imageSmoothingQuality = 'high';
  // 16px de margem é a recomendação do WhatsApp para figurinha com recorte.
  const box = fitInSquare(img.naturalWidth, img.naturalHeight, STICKER_SIZE, fit, fit === 'contain' ? 16 : 0);
  ctx.drawImage(img, box.x, box.y, box.width, box.height);
  URL.revokeObjectURL(img.src);
  return encodeUnderLimit((quality) => canvasToBlob(canvas, 'image/webp', quality));
}
