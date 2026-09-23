export type DetectedImageType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic';

// Assinaturas binárias (magic bytes) dos formatos suportados. Não confiamos
// na extensão nem no mimetype declarado pelo cliente (SKILL.md §68) —
// ambos são só metadados que o próprio usuário controla.
const SIGNATURES: { type: DetectedImageType; bytes: number[]; offset?: number }[] = [
  { type: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

// Marcas ("major brand") de HEIC específicas — os 4 bytes na caixa "ftyp"
// (offset 8-11; os primeiros 4 bytes do arquivo são o tamanho da caixa, que
// varia, por isso "ftyp" em si fica no offset 4). Não inclui "mif1"/"msf1"
// de propósito — são marcas HEIF genéricas, usadas por outros formatos além
// de HEIC, e essa ferramenta é especificamente para HEIC.
const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs'];

export function detectImageType(buffer: Buffer): DetectedImageType | null {
  for (const signature of SIGNATURES) {
    if (matches(buffer, signature.bytes, signature.offset ?? 0)) {
      return signature.type;
    }
  }

  // WebP: "RIFF" nos primeiros 4 bytes, "WEBP" nos bytes 8-11.
  if (matches(buffer, [0x52, 0x49, 0x46, 0x46], 0) && matches(buffer, [0x57, 0x45, 0x42, 0x50], 8)) {
    return 'image/webp';
  }

  // HEIC: "ftyp" no offset 4, marca major HEIC no offset 8-11 — mas nem
  // todo encoder HEIC usa uma marca HEIC como major brand. O próprio arquivo
  // de exemplo oficial do libheif (usado como fixture de teste, ver ADR-027)
  // declara major brand "mif1" (HEIF genérico) e só lista "heic" entre as
  // "compatible brands" que vêm depois (offset 16 em diante, 4 bytes cada,
  // até o fim da caixa "ftyp", cujo tamanho fica no offset 0). Então, além
  // da major brand, também verificamos as compatible brands.
  if (matches(buffer, [0x66, 0x74, 0x79, 0x70], 4) && buffer.length >= 12) {
    const majorBrand = buffer.subarray(8, 12).toString('ascii');
    if (HEIC_BRANDS.includes(majorBrand)) {
      return 'image/heic';
    }

    const boxSize = buffer.readUInt32BE(0);
    const end = Math.min(boxSize, buffer.length);
    for (let offset = 16; offset + 4 <= end; offset += 4) {
      const compatibleBrand = buffer.subarray(offset, offset + 4).toString('ascii');
      if (HEIC_BRANDS.includes(compatibleBrand)) {
        return 'image/heic';
      }
    }
  }

  return null;
}

function matches(buffer: Buffer, bytes: number[], offset: number): boolean {
  if (buffer.length < offset + bytes.length) {
    return false;
  }
  return bytes.every((byte, index) => buffer[offset + index] === byte);
}
