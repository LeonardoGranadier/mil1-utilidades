import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { wrapText, type ReceiptText } from './receipt';

export class UnsupportedCharacterError extends Error {}

const A4 = { width: 595.28, height: 841.89 };
const MARGIN = 56;

/** Meia folha A4, a partir do topo: dá para imprimir e recortar. */
export async function createReceiptPdf(receipt: ReceiptText): Promise<Blob> {
  const doc = await PDFDocument.create();
  doc.setTitle('Recibo');
  const page = doc.addPage([A4.width, A4.height]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const contentWidth = A4.width - MARGIN * 2;
  const ink = rgb(0.1, 0.1, 0.1);

  // As fontes padrão do PDF cobrem o português, mas não emoji ou outros alfabetos.
  const allText = Object.values(receipt).join('');
  try {
    regular.encodeText(allText);
  } catch {
    throw new UnsupportedCharacterError();
  }

  const draw = (text: string, y: number, size: number, font: PDFFont, align: 'left' | 'center' | 'right' = 'left') => {
    const free = contentWidth - font.widthOfTextAtSize(text, size);
    page.drawText(text, { x: MARGIN + (align === 'left' ? 0 : align === 'right' ? free : free / 2), y, size, font, color: ink });
  };

  let y = A4.height - 80;
  draw('RECIBO', y, 24, bold);
  draw(receipt.amount, y, 20, bold, 'right');
  y -= 16;
  page.drawLine({ start: { x: MARGIN, y }, end: { x: A4.width - MARGIN, y }, thickness: 1, color: ink });

  y -= 36;
  for (const line of wrapText(receipt.body, contentWidth, (text) => regular.widthOfTextAtSize(text, 12))) {
    draw(line, y, 12, regular);
    y -= 19;
  }

  y -= 20;
  for (const line of wrapText(receipt.placeAndDate, contentWidth, (text) => regular.widthOfTextAtSize(text, 12))) {
    draw(line, y, 12, regular, 'right');
    y -= 19;
  }

  y -= 50;
  page.drawLine({ start: { x: A4.width / 2 - 140, y }, end: { x: A4.width / 2 + 140, y }, thickness: 0.8, color: ink });
  y -= 17;
  for (const line of wrapText(receipt.receiver, contentWidth, (text) => bold.widthOfTextAtSize(text, 12))) {
    draw(line, y, 12, bold, 'center');
    y -= 16;
  }
  if (receipt.receiverDocument) draw(receipt.receiverDocument, y, 11, regular, 'center');

  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' });
}
