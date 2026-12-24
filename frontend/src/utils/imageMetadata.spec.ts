import { cleanImageMetadata, UnsupportedImageError } from './imageMetadata';

const text = (value: string) => [...value].map((char) => char.charCodeAt(0));
const u16 = (n: number) => [n >> 8, n & 255];
const u32 = (n: number) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255];
const contains = (bytes: Uint8Array, value: string) => String.fromCharCode(...bytes).includes(value);

/** TIFF big-endian: marca, modelo, orientação, data e GPS. */
function tiff(orientation: number): number[] {
  const entry = (tag: number, type: number, count: number, value: number[]) => [...u16(tag), ...u16(type), ...u32(count), ...value];
  // 8 cabeçalho + (2 + 5*12 + 4) = 74 é onde começa o IFD do Exif.
  const main = [
    ...u16(5),
    ...entry(0x010f, 2, 4, text('ACM\0')),
    ...entry(0x0110, 2, 3, text('X1\0\0')),
    ...entry(0x0112, 3, 1, [...u16(orientation), 0, 0]),
    ...entry(0x8769, 4, 1, u32(74)),
    ...entry(0x8825, 4, 1, u32(92)),
    ...u32(0),
  ];
  const exif = [...u16(1), ...entry(0x9003, 2, 20, u32(110)), ...u32(0)];
  const gps = [...u16(1), ...entry(2, 5, 3, u32(0)), ...u32(0)];
  return [...text('MM'), 0, 42, ...u32(8), ...main, ...exif, ...gps, ...text('2026:12:24 10:30:00\0')];
}

const segment = (marker: number, data: number[]) => [0xff, marker, ...u16(data.length + 2), ...data];
const SCAN = [...segment(0xda, [1, 2]), 10, 0xff, 0x00, 20, 0xff, 0xd0, 30];

function jpeg(orientation: number): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8,
    ...segment(0xe0, text('JFIF\0')),
    ...segment(0xe1, [...text('Exif\0\0'), ...tiff(orientation)]),
    ...segment(0xe1, text('http://ns.adobe.com/xap/1.0/\0SEGREDO')),
    ...segment(0xe2, text('ICC_PROFILE\0cor')),
    ...segment(0xe2, text('MPF\0SEGREDO')),
    ...segment(0xfe, text('SEGREDO')),
    ...segment(0xdb, [7, 7]),
    ...SCAN,
    0xff, 0xd9,
    ...text('SEGREDO depois do fim'),
  ]);
}

function pngChunk(type: string, data: number[]) {
  return [...u32(data.length), ...text(type), ...data, 0, 0, 0, 0];
}

function webpChunk(type: string, data: number[]) {
  return [...text(type), data.length, 0, 0, 0, ...data, ...(data.length % 2 ? [0] : [])];
}

describe('cleanImageMetadata', () => {
  it('reports what a JPEG was carrying', () => {
    expect(cleanImageMetadata(jpeg(1)).found).toEqual({ hasLocation: true, camera: 'ACM X1', takenAt: '2026:12:24 10:30:00' });
  });

  it('removes every metadata block of a JPEG and keeps pixels and color profile', () => {
    const { bytes, type } = cleanImageMetadata(jpeg(1));
    expect(type).toBe('image/jpeg');
    expect([...bytes]).toEqual([
      0xff, 0xd8,
      ...segment(0xe0, text('JFIF\0')),
      ...segment(0xe2, text('ICC_PROFILE\0cor')),
      ...segment(0xdb, [7, 7]),
      ...SCAN,
      0xff, 0xd9,
    ]);
  });

  it('keeps only the orientation when the photo depends on it', () => {
    const { bytes } = cleanImageMetadata(jpeg(6));
    expect(contains(bytes, 'SEGREDO')).toBe(false);
    const again = cleanImageMetadata(bytes);
    expect(again.found).toEqual({ hasLocation: false, camera: null, takenAt: null });
    expect([...again.bytes]).toEqual([...bytes]);
    expect(contains(bytes, 'Exif')).toBe(true);
  });

  it('cleans PNG text, Exif and anything after the end', () => {
    const png = new Uint8Array([
      0x89, ...text('PNG'), 13, 10, 26, 10,
      ...pngChunk('IHDR', [1]), ...pngChunk('tEXt', text('SEGREDO')), ...pngChunk('eXIf', tiff(1)),
      ...pngChunk('IDAT', [9]), ...pngChunk('IEND', []), ...text('SEGREDO'),
    ]);
    const { bytes, found } = cleanImageMetadata(png);
    expect(found.hasLocation).toBe(true);
    expect([...bytes]).toEqual([
      0x89, ...text('PNG'), 13, 10, 26, 10, ...pngChunk('IHDR', [1]), ...pngChunk('IDAT', [9]), ...pngChunk('IEND', []),
    ]);
  });

  it('cleans WebP, fixing the size and the flags', () => {
    const body = [
      ...webpChunk('VP8X', [0x1c, 0, 0, 0, 0, 0, 0, 0, 0, 0]), ...webpChunk('VP8 ', [1, 2, 3]),
      ...webpChunk('EXIF', tiff(1)), ...webpChunk('XMP ', text('SEGREDO')),
    ];
    const size = body.length + 4;
    const { bytes, found } = cleanImageMetadata(
      new Uint8Array([...text('RIFF'), size & 255, size >> 8, 0, 0, ...text('WEBP'), ...body]),
    );
    const clean = [...webpChunk('VP8X', [0x10, 0, 0, 0, 0, 0, 0, 0, 0, 0]), ...webpChunk('VP8 ', [1, 2, 3])];
    expect(found.camera).toBe('ACM X1');
    expect([...bytes]).toEqual([...text('RIFF'), clean.length + 4, 0, 0, 0, ...text('WEBP'), ...clean]);
  });

  it('refuses other formats and truncated files', () => {
    expect(() => cleanImageMetadata(new Uint8Array(text('GIF89a')))).toThrow(UnsupportedImageError);
    expect(() => cleanImageMetadata(jpeg(1).slice(0, 40))).toThrow(UnsupportedImageError);
  });
});
