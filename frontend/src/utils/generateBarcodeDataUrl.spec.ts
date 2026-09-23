import { generateBarcodeDataUrl } from './generateBarcodeDataUrl';

describe('generateBarcodeDataUrl', () => {
  it('generates a real PNG data URL for CODE128 (accepts any text)', () => {
    const dataUrl = generateBarcodeDataUrl('PRODUTO-001', 'CODE128');
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(dataUrl.length).toBeGreaterThan(500);
  });

  it('generates a real PNG data URL for a valid EAN-13 number', () => {
    const dataUrl = generateBarcodeDataUrl('5901234123457', 'EAN13');
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('throws for text incompatible with the chosen format (EAN-13 needs digits)', () => {
    expect(() => generateBarcodeDataUrl('not-numeric', 'EAN13')).toThrow();
  });
});
