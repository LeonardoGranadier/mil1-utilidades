import { EncryptedPDFError, PDFDocument, degrees } from 'pdf-lib';

/** Retângulo em frações (0 a 1) da página como ela aparece na tela, a partir do canto superior esquerdo. */
export interface VisualRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class ProtectedPdfError extends Error {}

/** Converte da página vista na tela para as coordenadas do PDF, que começam
 * embaixo e não consideram a rotação da página. Escaneados e fotos de celular
 * costumam ter rotação. */
export function placeOnPage(
  box: { x: number; y: number; width: number; height: number },
  rotation: number,
  rect: VisualRect,
): { x: number; y: number; width: number; height: number; angle: number } {
  const angle = ((rotation % 360) + 360) % 360;
  const sideways = angle % 180 !== 0;
  const pageWidth = sideways ? box.height : box.width;
  const pageHeight = sideways ? box.width : box.height;
  const left = rect.x * pageWidth;
  const bottom = (1 - rect.y - rect.height) * pageHeight;
  const point = {
    0: { x: left, y: bottom },
    90: { x: box.width - bottom, y: left },
    180: { x: box.width - left, y: box.height - bottom },
    270: { x: bottom, y: box.height - left },
  }[angle] ?? { x: left, y: bottom };
  return { x: box.x + point.x, y: box.y + point.y, width: rect.width * pageWidth, height: rect.height * pageHeight, angle };
}

export async function signPdf(pdf: ArrayBuffer, signaturePng: string, pageIndex: number, rect: VisualRect): Promise<Blob> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(pdf, { updateMetadata: false });
  } catch (error) {
    if (error instanceof EncryptedPDFError) throw new ProtectedPdfError();
    throw error;
  }
  const page = doc.getPage(pageIndex);
  const { angle, ...place } = placeOnPage(page.getCropBox(), page.getRotation().angle, rect);
  page.drawImage(await doc.embedPng(signaturePng), { ...place, rotate: degrees(angle) });
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' });
}

/** Menor retângulo com tinta, para a assinatura não levar o espaço vazio em volta. */
export function inkBounds(pixels: Uint8ClampedArray, width: number, height: number) {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right < 0 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}
