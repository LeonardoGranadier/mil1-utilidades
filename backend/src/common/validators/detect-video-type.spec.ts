import { detectVideoType } from './detect-video-type.js';

function bytes(...values: number[]): Buffer {
  return Buffer.from(values);
}

describe('detectVideoType', () => {
  it('detects MP4 by the "ftyp" box at offset 4', () => {
    // Cabeçalho real de um MP4 (tamanho do box + "ftyp" + "isom").
    const buffer = bytes(0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d);
    expect(detectVideoType(buffer)).toBe('video/mp4');
  });

  it('detects WebM by its EBML signature', () => {
    const buffer = bytes(0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81);
    expect(detectVideoType(buffer)).toBe('video/webm');
  });

  it('returns null for a plain text file, even if renamed to .mp4', () => {
    expect(detectVideoType(Buffer.from('não sou um vídeo', 'utf-8'))).toBeNull();
  });

  it('returns null for a buffer too short to contain the ftyp box', () => {
    expect(detectVideoType(bytes(0x00, 0x00))).toBeNull();
  });

  it('returns null for an empty buffer', () => {
    expect(detectVideoType(Buffer.alloc(0))).toBeNull();
  });
});
