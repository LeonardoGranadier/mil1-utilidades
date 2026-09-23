import convert from 'heic-convert';

export type HeicTargetFormat = 'jpeg' | 'png';

/**
 * Converte HEIC/HEIF para JPEG ou PNG via `heic-convert` (ADR-027) — WASM
 * puro (libheif compilado com Emscripten), sem binário de sistema, ao
 * contrário de Tesseract/FFmpeg/Ghostscript/poppler-utils. CPU-intensivo o
 * bastante (~0.4-4s por imagem, medido testando) para justificar fila
 * assíncrona (ADR-020), igual às outras 6 ferramentas pesadas — não é uma
 * operação leve como as de `@cantoo/pdf-lib`.
 */
export async function convertHeicImage(buffer: Buffer, targetFormat: HeicTargetFormat): Promise<Buffer> {
  const output = await convert({
    buffer,
    format: targetFormat === 'png' ? 'PNG' : 'JPEG',
    quality: 0.85,
  });
  return Buffer.from(output);
}
