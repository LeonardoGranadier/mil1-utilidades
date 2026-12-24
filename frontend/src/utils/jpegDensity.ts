/** O canvas grava JPEG sem dizer a resolução de impressão. Aqui os campos do
 * cabeçalho JFIF passam a indicar `dpi` pontos por polegada. */
export async function withJpegDensity(blob: Blob, dpi: number): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const isJfif = bytes[2] === 0xff && bytes[3] === 0xe0 && String.fromCharCode(...bytes.subarray(6, 10)) === 'JFIF';
  if (!isJfif) return blob;
  bytes.set([1, dpi >> 8, dpi & 0xff, dpi >> 8, dpi & 0xff], 13);
  return new Blob([bytes], { type: blob.type });
}
