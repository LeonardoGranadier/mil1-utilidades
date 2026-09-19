export type DetectedImageType = 'image/jpeg' | 'image/png' | 'image/webp';

// Assinaturas binárias (magic bytes) dos formatos suportados. Não confiamos
// na extensão nem no mimetype declarado pelo cliente (SKILL.md §68) —
// ambos são só metadados que o próprio usuário controla.
const SIGNATURES: { type: DetectedImageType; bytes: number[]; offset?: number }[] = [
  { type: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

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

  return null;
}

function matches(buffer: Buffer, bytes: number[], offset: number): boolean {
  if (buffer.length < offset + bytes.length) {
    return false;
  }
  return bytes.every((byte, index) => buffer[offset + index] === byte);
}
