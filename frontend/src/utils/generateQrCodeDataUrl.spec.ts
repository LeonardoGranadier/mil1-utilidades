import { generateQrCodeDataUrl } from './generateQrCodeDataUrl';

describe('generateQrCodeDataUrl', () => {
  it('generates a real PNG data URL for a URL', async () => {
    const dataUrl = await generateQrCodeDataUrl('https://www.mil1utilidades.com.br');
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(dataUrl.length).toBeGreaterThan(500);
  });

  it('generates a real PNG data URL for plain text', async () => {
    const dataUrl = await generateQrCodeDataUrl('texto qualquer');
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('rejects for text too long to fit in a QR code', async () => {
    await expect(generateQrCodeDataUrl('a'.repeat(5000))).rejects.toThrow();
  });
});
