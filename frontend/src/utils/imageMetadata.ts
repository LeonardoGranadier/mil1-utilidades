/** Lê e remove metadados de JPEG, PNG e WebP mexendo só nos bytes do
 * arquivo (ADR-098): os pixels não são recomprimidos, então não há perda.
 * Guarda-se só o que muda a aparência: perfil de cor e orientação. */

export interface ImageMetadata {
  hasLocation: boolean;
  /** Ex.: "samsung SM-S911B". */
  camera: string | null;
  /** Como está no arquivo: "2026:12:24 10:30:00". */
  takenAt: string | null;
}

export interface CleanedImage {
  bytes: Uint8Array<ArrayBuffer>;
  type: 'image/jpeg' | 'image/png' | 'image/webp';
  found: ImageMetadata;
  removedBytes: number;
}

export class UnsupportedImageError extends Error {}

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

interface Exif extends ImageMetadata {
  orientation: number;
}

const NO_EXIF: Exif = { hasLocation: false, camera: null, takenAt: null, orientation: 1 };

/** `tiff` começa no cabeçalho "II"/"MM". Exif quebrado não impede a limpeza. */
function readExif(tiff: Uint8Array): Exif {
  try {
    const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
    const little = ascii(tiff, 0, 2) === 'II';
    const u16 = (at: number) => view.getUint16(at, little);
    const u32 = (at: number) => view.getUint32(at, little);
    const readIfd = (at: number) => {
      const tags = new Map<number, number>();
      const count = u16(at);
      for (let i = 0; i < count; i++) tags.set(u16(at + 2 + i * 12), at + 2 + i * 12);
      return tags;
    };
    const text = (entry: number | undefined) => {
      if (entry === undefined) return '';
      const length = u32(entry + 4);
      const start = length <= 4 ? entry + 8 : u32(entry + 8);
      return ascii(tiff, start, Math.min(length, 200)).split('\0')[0].trim();
    };

    const main = readIfd(u32(4));
    const exifPointer = main.get(0x8769);
    const gpsPointer = main.get(0x8825);
    const details = exifPointer === undefined ? new Map<number, number>() : readIfd(u32(exifPointer + 8));
    const gps = gpsPointer === undefined ? new Map<number, number>() : readIfd(u32(gpsPointer + 8));
    const orientationEntry = main.get(0x0112);
    const orientation = orientationEntry === undefined ? 1 : u16(orientationEntry + 8);
    const make = text(main.get(0x010f));
    const model = text(main.get(0x0110));
    return {
      // Latitude (2) ou longitude (4): só o bloco de GPS vazio não conta.
      hasLocation: gps.has(2) || gps.has(4),
      camera: (model.toLowerCase().startsWith(make.toLowerCase()) ? model : `${make} ${model}`).trim() || null,
      takenAt: text(details.get(0x9003)) || text(main.get(0x0132)) || null,
      orientation: orientation >= 1 && orientation <= 8 ? orientation : 1,
    };
  } catch {
    return NO_EXIF;
  }
}

/** Exif com uma única etiqueta: a orientação. Sem ela a foto apareceria deitada. */
function orientationTiff(orientation: number): Uint8Array {
  return new Uint8Array([
    0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0,
  ]);
}

const EXIF_HEADER = new Uint8Array([0x45, 0x78, 0x69, 0x66, 0, 0]);

/** Fim dos dados comprimidos que começam em `at`: o próximo marcador real. */
function skipScan(bytes: Uint8Array, at: number): number {
  while (at < bytes.length - 1) {
    const next = bytes[at + 1];
    if (bytes[at] === 0xff && next !== 0 && next !== 0xff && !(next >= 0xd0 && next <= 0xd7)) return at;
    at++;
  }
  return bytes.length;
}

function cleanJpeg(bytes: Uint8Array): { parts: Uint8Array[]; exif: Exif } {
  const kept: Uint8Array[] = [];
  let exif = NO_EXIF;
  let at = 2;
  while (at < bytes.length - 1) {
    if (bytes[at] !== 0xff) throw new UnsupportedImageError('JPEG inválido');
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at++; // byte de preenchimento
      continue;
    }
    // Depois do fim da imagem podem vir outra foto ou um vídeo (foto com
    // movimento), com metadados próprios: tudo isso fica de fora.
    if (marker === 0xd9) break;
    if (at + 4 > bytes.length) throw new UnsupportedImageError('JPEG inválido');
    const end = at + 2 + ((bytes[at + 2] << 8) | bytes[at + 3]);
    if (end > bytes.length || end < at + 4) throw new UnsupportedImageError('JPEG inválido');
    const isExif = marker === 0xe1 && ascii(bytes, at + 4, 4) === 'Exif';
    if (isExif && exif === NO_EXIF) exif = readExif(bytes.subarray(at + 10, end));

    const isMetadata = (marker >= 0xe0 && marker <= 0xef) || marker === 0xfe;
    const isNeeded =
      (marker === 0xe0 && ascii(bytes, at + 4, 4) === 'JFIF') ||
      (marker === 0xe2 && ascii(bytes, at + 4, 11) === 'ICC_PROFILE') ||
      (marker === 0xee && ascii(bytes, at + 4, 5) === 'Adobe');
    const segmentEnd = marker === 0xda ? skipScan(bytes, end) : end;
    if (!isMetadata || isNeeded) kept.push(bytes.subarray(at, segmentEnd));
    at = segmentEnd;
  }
  const parts = [bytes.subarray(0, 2)];
  if (exif.orientation !== 1) {
    const tiff = orientationTiff(exif.orientation);
    const length = 2 + EXIF_HEADER.length + tiff.length;
    parts.push(new Uint8Array([0xff, 0xe1, length >> 8, length & 0xff]), EXIF_HEADER, tiff);
  }
  return { parts: [...parts, ...kept, new Uint8Array([0xff, 0xd9])], exif };
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

const PNG_KEEP = new Set([
  'IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'cICP', 'sBIT', 'bKGD', 'hIST', 'pHYs',
  'acTL', 'fcTL', 'fdAT',
]);

function cleanPng(bytes: Uint8Array): { parts: Uint8Array[]; exif: Exif } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kept: { type: string; data: Uint8Array }[] = [];
  let exif = NO_EXIF;
  let at = 8;
  while (at + 12 <= bytes.length) {
    const end = at + 12 + view.getUint32(at);
    if (end > bytes.length) throw new UnsupportedImageError('PNG inválido');
    const type = ascii(bytes, at + 4, 4);
    if (type === 'eXIf') exif = readExif(bytes.subarray(at + 8, end - 4));
    if (PNG_KEEP.has(type)) kept.push({ type, data: bytes.subarray(at, end) });
    if (type === 'IEND') break;
    at = end;
  }
  const parts = kept.map((chunk) => chunk.data);
  if (exif.orientation !== 1) {
    const body = concat([new Uint8Array([0x65, 0x58, 0x49, 0x66]), orientationTiff(exif.orientation)]);
    const chunk = new Uint8Array(body.length + 8);
    const chunkView = new DataView(chunk.buffer);
    chunkView.setUint32(0, body.length - 4);
    chunk.set(body, 4);
    chunkView.setUint32(body.length + 4, crc32(body));
    parts.splice(1, 0, chunk); // logo depois do IHDR
  }
  return { parts: [bytes.subarray(0, 8), ...parts], exif };
}

const WEBP_KEEP = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);

function cleanWebp(bytes: Uint8Array): { parts: Uint8Array[]; exif: Exif } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const limit = Math.min(bytes.length, 8 + view.getUint32(4, true));
  const kept: Uint8Array[] = [];
  let exif = NO_EXIF;
  let at = 12;
  while (at + 8 <= limit) {
    const type = ascii(bytes, at, 4);
    const size = view.getUint32(at + 4, true);
    const end = at + 8 + size + (size % 2);
    if (at + 8 + size > bytes.length) throw new UnsupportedImageError('WebP inválido');
    if (type === 'EXIF') {
      const start = ascii(bytes, at + 8, 4) === 'Exif' ? at + 14 : at + 8;
      exif = readExif(bytes.subarray(start, at + 8 + size));
    }
    if (WEBP_KEEP.has(type)) kept.push(bytes.slice(at, end));
    at = end;
  }
  const header = kept.find((chunk) => ascii(chunk, 0, 4) === 'VP8X');
  if (header) {
    header[8] &= ~0x0c; // sem Exif nem XMP
    if (exif.orientation !== 1) {
      header[8] |= 0x08;
      const tiff = orientationTiff(exif.orientation);
      kept.push(new Uint8Array([0x45, 0x58, 0x49, 0x46, tiff.length, 0, 0, 0]), tiff);
    }
  }
  const body = concat(kept);
  const riff = bytes.slice(0, 12);
  new DataView(riff.buffer).setUint32(4, body.length + 4, true);
  return { parts: [riff, body], exif };
}

export function cleanImageMetadata(bytes: Uint8Array): CleanedImage {
  let type: CleanedImage['type'];
  let cleaned: { parts: Uint8Array[]; exif: Exif };
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    type = 'image/jpeg';
    cleaned = cleanJpeg(bytes);
  } else if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === 'PNG') {
    type = 'image/png';
    cleaned = cleanPng(bytes);
  } else if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    type = 'image/webp';
    cleaned = cleanWebp(bytes);
  } else {
    throw new UnsupportedImageError('Formato não suportado');
  }
  const out = concat(cleaned.parts);
  const { hasLocation, camera, takenAt } = cleaned.exif;
  return { bytes: out, type, found: { hasLocation, camera, takenAt }, removedBytes: Math.max(0, bytes.length - out.length) };
}
