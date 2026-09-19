// "%PDF-" nos primeiros bytes. Mesma lógica de detect-image-type.ts: não
// confiamos em extensão nem Content-Type declarado (SKILL.md §68).
const PDF_SIGNATURE = Buffer.from('%PDF-', 'ascii');

export function isPdfSignature(buffer: Buffer): boolean {
  if (buffer.length < PDF_SIGNATURE.length) {
    return false;
  }
  return buffer.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE);
}
