/** Medidas em milímetros. */
export const PHOTO_SIZES = {
  '3x4': { width: 30, height: 40 },
  '5x7': { width: 50, height: 70 },
  '2x2': { width: 51, height: 51 },
} as const;
export type PhotoSizeId = keyof typeof PHOTO_SIZES;

export const PAPERS = {
  '10x15': { width: 150, height: 100, margin: 3 },
  a4: { width: 210, height: 297, margin: 10 },
} as const;
export type PaperId = keyof typeof PAPERS;

export const PRINT_DPI = 300;
const GAP_MM = 2;

export const mmToPx = (mm: number) => Math.round((mm / 25.4) * PRINT_DPI);

/** Posição (mm) de cada foto, com o bloco centralizado no papel. */
export function layoutSheet(sizeId: PhotoSizeId, paperId: PaperId): { x: number; y: number }[] {
  const photo = PHOTO_SIZES[sizeId];
  const paper = PAPERS[paperId];
  const fit = (available: number, size: number) => Math.floor((available - paper.margin * 2 + GAP_MM) / (size + GAP_MM));
  const columns = fit(paper.width, photo.width);
  const rows = fit(paper.height, photo.height);
  const left = (paper.width - (columns * (photo.width + GAP_MM) - GAP_MM)) / 2;
  const top = (paper.height - (rows * (photo.height + GAP_MM) - GAP_MM)) / 2;
  return Array.from({ length: columns * rows }, (_, index) => ({
    x: left + (index % columns) * (photo.width + GAP_MM),
    y: top + Math.floor(index / columns) * (photo.height + GAP_MM),
  }));
}

export interface CropPosition {
  /** 1 = a maior área possível da foto. */
  zoom: number;
  /** 0 a 100: esquerda→direita e cima→baixo. */
  x: number;
  y: number;
}

/** Área da foto original que vira a 3x4, sempre dentro da imagem. */
export function cropFor(imageWidth: number, imageHeight: number, sizeId: PhotoSizeId, { zoom, x, y }: CropPosition) {
  const { width, height } = PHOTO_SIZES[sizeId];
  const scale = Math.min(imageWidth / width, imageHeight / height) / Math.max(1, zoom);
  const cropWidth = width * scale;
  const cropHeight = height * scale;
  return {
    x: ((imageWidth - cropWidth) * x) / 100,
    y: ((imageHeight - cropHeight) * y) / 100,
    width: cropWidth,
    height: cropHeight,
  };
}

export function drawPhoto(canvas: HTMLCanvasElement, img: HTMLImageElement, sizeId: PhotoSizeId, position: CropPosition): void {
  const crop = cropFor(img.naturalWidth, img.naturalHeight, sizeId, position);
  canvas.width = mmToPx(PHOTO_SIZES[sizeId].width);
  canvas.height = mmToPx(PHOTO_SIZES[sizeId].height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
}

export function drawSheet(photo: HTMLCanvasElement, sizeId: PhotoSizeId, paperId: PaperId): HTMLCanvasElement {
  const paper = PAPERS[paperId];
  const canvas = document.createElement('canvas');
  canvas.width = mmToPx(paper.width);
  canvas.height = mmToPx(paper.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#bbb';
  for (const { x, y } of layoutSheet(sizeId, paperId)) {
    ctx.drawImage(photo, mmToPx(x), mmToPx(y));
    ctx.strokeRect(mmToPx(x) - 0.5, mmToPx(y) - 0.5, photo.width + 1, photo.height + 1);
  }
  return canvas;
}
