import { readJpegOrientation } from './jpeg-orientation.js';

function jpegWithOrientation(value: number, littleEndian = false): Buffer {
  const tiff = Buffer.alloc(26);
  tiff.write(littleEndian ? 'II' : 'MM', 0, 'latin1');
  const u16 = (n: number, at: number) => (littleEndian ? tiff.writeUInt16LE(n, at) : tiff.writeUInt16BE(n, at));
  const u32 = (n: number, at: number) => (littleEndian ? tiff.writeUInt32LE(n, at) : tiff.writeUInt32BE(n, at));
  u16(42, 2);
  u32(8, 4);
  u16(1, 8);
  u16(0x0112, 10);
  u16(3, 12);
  u32(1, 14);
  u16(value, 18);
  const length = Buffer.alloc(2);
  length.writeUInt16BE(2 + 6 + tiff.length);
  return Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe1]), length, Buffer.from('Exif\0\0', 'latin1'), tiff, Buffer.from([0xff, 0xda, 0, 2])]);
}

describe('readJpegOrientation', () => {
  it('reads the orientation in both byte orders', () => {
    expect(readJpegOrientation(jpegWithOrientation(6))).toBe(6);
    expect(readJpegOrientation(jpegWithOrientation(8, true))).toBe(8);
  });

  it('falls back to 1 without EXIF or with broken data', () => {
    expect(readJpegOrientation(Buffer.from([0xff, 0xd8, 0xff, 0xda, 0, 2]))).toBe(1);
    expect(readJpegOrientation(Buffer.from([0xff, 0xd8]))).toBe(1);
    expect(readJpegOrientation(jpegWithOrientation(99))).toBe(1);
    const whole = jpegWithOrientation(6);
    for (let size = 0; size < whole.length; size++) {
      expect(() => readJpegOrientation(whole.subarray(0, size))).not.toThrow();
    }
  });
});
