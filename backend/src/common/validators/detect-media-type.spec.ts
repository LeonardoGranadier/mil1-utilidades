import { detectMediaType } from './detect-media-type.js';

function bytes(...values: number[]): Buffer {
  return Buffer.from(values);
}

describe('detectMediaType', () => {
  it('detects an MP3 (ID3 tag) as audio', () => {
    const buffer = Buffer.concat([Buffer.from('ID3', 'ascii'), bytes(0, 0, 0, 0)]);
    expect(detectMediaType(buffer)).toEqual({ kind: 'audio', type: 'audio/mpeg' });
  });

  it('detects a WAV (RIFF/WAVE) as audio', () => {
    const buffer = Buffer.concat([Buffer.from('RIFF', 'ascii'), bytes(0, 0, 0, 0), Buffer.from('WAVE', 'ascii')]);
    expect(detectMediaType(buffer)).toEqual({ kind: 'audio', type: 'audio/wav' });
  });

  it('detects an MP4 (ftyp box) as video', () => {
    const buffer = Buffer.concat([bytes(0, 0, 0, 0x18), Buffer.from('ftyp', 'ascii'), bytes(0, 0, 0, 0)]);
    expect(detectMediaType(buffer)).toEqual({ kind: 'video', type: 'video/mp4' });
  });

  it('detects a WebM (EBML signature) as video', () => {
    const buffer = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0]);
    expect(detectMediaType(buffer)).toEqual({ kind: 'video', type: 'video/webm' });
  });

  it('returns null for a file that is neither audio nor video', () => {
    expect(detectMediaType(Buffer.from('não sou mídia nenhuma', 'utf-8'))).toBeNull();
  });
});
