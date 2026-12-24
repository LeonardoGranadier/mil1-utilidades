import { PDFDocument } from 'pdf-lib';

/** PDF de uma página no tamanho exato do papel, para imprimir em 100%. */
export async function imageToPdf(jpeg: Blob, widthMm: number, heightMm: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  const width = (widthMm / 25.4) * 72;
  const height = (heightMm / 25.4) * 72;
  doc.addPage([width, height]).drawImage(await doc.embedJpg(await jpeg.arrayBuffer()), { x: 0, y: 0, width, height });
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' });
}
