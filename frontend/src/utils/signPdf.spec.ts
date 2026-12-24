import { PDFDocument, degrees } from 'pdf-lib';
import { inkBounds, placeOnPage, signPdf } from './signPdf';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

describe('placeOnPage', () => {
  const box = { x: 10, y: 20, width: 200, height: 400 };
  const topLeft = { x: 0, y: 0, width: 0.5, height: 0.25 };

  it.each([
    // O canto inferior esquerdo *visto na tela*, em coordenadas do PDF.
    [0, { x: 10, y: 320, width: 100, height: 100, angle: 0 }],
    [90, { x: 60, y: 20, width: 200, height: 50, angle: 90 }],
    [180, { x: 210, y: 120, width: 100, height: 100, angle: 180 }],
    [270, { x: 160, y: 420, width: 200, height: 50, angle: 270 }],
    [-90, { x: 160, y: 420, width: 200, height: 50, angle: 270 }],
  ])('places the top-left corner of a page rotated by %i', (rotation, expected) => {
    expect(placeOnPage(box, rotation, topLeft)).toEqual(expected);
  });
});

describe('signPdf', () => {
  it('keeps the pages and draws the signature on the chosen one', async () => {
    const source = await PDFDocument.create();
    source.addPage([200, 300]);
    source.addPage([200, 300]).setRotation(degrees(90));
    const bytes = await source.save();
    const blob = await signPdf(new Uint8Array(bytes).buffer, PNG, 1, { x: 0.1, y: 0.1, width: 0.3, height: 0.1 });
    const signed = await PDFDocument.load(await blob.arrayBuffer());
    expect(signed.getPageCount()).toBe(2);
    expect(signed.getPage(1).getRotation().angle).toBe(90);
    expect(signed.getPage(1).node.Resources()?.toString()).toContain('XObject');
    expect(signed.getPage(0).node.Resources()?.toString() ?? '').not.toContain('/Image');
  });
});

describe('inkBounds', () => {
  it('finds the drawn area, or nothing', () => {
    const pixels = new Uint8ClampedArray(4 * 5 * 4);
    expect(inkBounds(pixels, 4, 5)).toBeNull();
    pixels[(1 * 4 + 1) * 4 + 3] = 255;
    pixels[(3 * 4 + 2) * 4 + 3] = 9;
    expect(inkBounds(pixels, 4, 5)).toEqual({ x: 1, y: 1, width: 2, height: 3 });
  });
});
