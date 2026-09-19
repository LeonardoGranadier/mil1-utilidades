import { detectImageType } from './detect-image-type.js';

function bytes(...values: number[]): Buffer {
  return Buffer.from(values);
}

describe('detectImageType', () => {
  it('detects a JPEG by its magic bytes', () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10))).toBe('image/jpeg');
  });

  it('detects a PNG by its magic bytes', () => {
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00))).toBe('image/png');
  });

  it('detects a WebP by its RIFF/WEBP markers', () => {
    const buffer = Buffer.concat([
      bytes(0x52, 0x49, 0x46, 0x46), // "RIFF"
      bytes(0x00, 0x00, 0x00, 0x00), // tamanho do chunk (irrelevante para o teste)
      bytes(0x57, 0x45, 0x42, 0x50), // "WEBP"
    ]);
    expect(detectImageType(buffer)).toBe('image/webp');
  });

  it('returns null for a plain text file, even if it were renamed to .png', () => {
    expect(detectImageType(Buffer.from('não sou uma imagem', 'utf-8'))).toBeNull();
  });

  it('returns null for a JPEG whose bytes were tampered to claim PNG headers only partially', () => {
    // Só os 3 primeiros bytes de PNG, sem o resto da assinatura — não deve validar.
    expect(detectImageType(bytes(0x89, 0x50, 0x4e))).toBeNull();
  });

  it('returns null for an empty buffer', () => {
    expect(detectImageType(Buffer.alloc(0))).toBeNull();
  });
});
