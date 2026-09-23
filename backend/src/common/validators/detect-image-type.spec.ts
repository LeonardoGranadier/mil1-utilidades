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

  it('detects a HEIC by its ftyp box and major brand', () => {
    const buffer = Buffer.concat([
      bytes(0x00, 0x00, 0x00, 0x18), // tamanho da caixa (irrelevante para o teste)
      bytes(0x66, 0x74, 0x79, 0x70), // "ftyp"
      bytes(0x68, 0x65, 0x69, 0x63), // "heic" (major brand)
      bytes(0x00, 0x00, 0x00, 0x00),
    ]);
    expect(detectImageType(buffer)).toBe('image/heic');
  });

  it('returns null for a generic HEIF file that is not specifically HEIC (major brand "mif1", no compatible brands)', () => {
    const buffer = Buffer.concat([
      bytes(0x00, 0x00, 0x00, 0x18),
      bytes(0x66, 0x74, 0x79, 0x70), // "ftyp"
      bytes(0x6d, 0x69, 0x66, 0x31), // "mif1" — HEIF genérico, não HEIC especificamente
    ]);
    expect(detectImageType(buffer)).toBeNull();
  });

  it('detects a HEIC whose major brand is the generic "mif1" but lists "heic" as a compatible brand (real-world case: libheif\'s own example.heic)', () => {
    const buffer = Buffer.concat([
      bytes(0x00, 0x00, 0x00, 0x1c), // tamanho da caixa: 28 bytes
      bytes(0x66, 0x74, 0x79, 0x70), // "ftyp"
      bytes(0x6d, 0x69, 0x66, 0x31), // major brand: "mif1" (genérico)
      bytes(0x00, 0x00, 0x00, 0x00), // minor version
      bytes(0x6d, 0x69, 0x66, 0x31), // compatible brand: "mif1"
      bytes(0x68, 0x65, 0x69, 0x63), // compatible brand: "heic"
      bytes(0x68, 0x65, 0x76, 0x63), // compatible brand: "hevc"
    ]);
    expect(detectImageType(buffer)).toBe('image/heic');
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
