/** Orientação EXIF de um JPEG (1 a 8; 1 = já em pé). Celulares gravam a foto
 * "deitada" e anotam aqui quanto girar; o PDF ignora essa anotação, então a
 * foto saía deitada (ADR-123). Sem EXIF, ou com EXIF estranho, devolve 1. */
export function readJpegOrientation(buffer: Buffer): number {
  let offset = 2; // depois do marcador inicial FF D8
  while (offset + 4 <= buffer.length && buffer[offset] === 0xff) {
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    // FF DA: começam os dados da imagem, não há mais metadados.
    if (marker === 0xda || length < 2) return 1;
    if (marker === 0xe1 && buffer.toString('latin1', offset + 4, offset + 10) === 'Exif\0\0') {
      return orientationFromTiff(buffer.subarray(offset + 10, offset + 2 + length));
    }
    offset += 2 + length;
  }
  return 1;
}

function orientationFromTiff(tiff: Buffer): number {
  if (tiff.length < 8) return 1;
  const littleEndian = tiff.toString('latin1', 0, 2) === 'II';
  const uint16 = (at: number) => (littleEndian ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at));
  const directory = littleEndian ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
  if (directory + 2 > tiff.length) return 1;

  const entries = uint16(directory);
  for (let index = 0; index < entries; index++) {
    const entry = directory + 2 + index * 12;
    if (entry + 12 > tiff.length) return 1;
    if (uint16(entry) === 0x0112) {
      const orientation = uint16(entry + 8);
      return orientation >= 1 && orientation <= 8 ? orientation : 1;
    }
  }
  return 1;
}
