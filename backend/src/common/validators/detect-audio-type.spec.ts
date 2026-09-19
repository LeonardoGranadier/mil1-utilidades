import { detectAudioType } from './detect-audio-type.js';

function bytes(...values: number[]): Buffer {
  return Buffer.from(values);
}

describe('detectAudioType', () => {
  it('detects MP3 with an ID3 tag', () => {
    expect(detectAudioType(Buffer.from('ID3\x04\x00\x00\x00\x00', 'ascii'))).toBe('audio/mpeg');
  });

  it('detects MP3 by frame sync (no ID3 tag)', () => {
    expect(detectAudioType(bytes(0xff, 0xfb, 0x90, 0x00))).toBe('audio/mpeg');
  });

  it('detects WAV by "RIFF"..."WAVE"', () => {
    const buffer = Buffer.concat([Buffer.from('RIFF', 'ascii'), bytes(0, 0, 0, 0), Buffer.from('WAVE', 'ascii')]);
    expect(detectAudioType(buffer)).toBe('audio/wav');
  });

  it('does not confuse WAV with WebP (same RIFF container, different inner tag)', () => {
    const webp = Buffer.concat([Buffer.from('RIFF', 'ascii'), bytes(0, 0, 0, 0), Buffer.from('WEBP', 'ascii')]);
    expect(detectAudioType(webp)).toBeNull();
  });

  it('detects OGG', () => {
    expect(detectAudioType(Buffer.from('OggS\x00\x02', 'ascii'))).toBe('audio/ogg');
  });

  it('detects FLAC', () => {
    expect(detectAudioType(Buffer.from('fLaC\x00\x00\x00"', 'ascii'))).toBe('audio/flac');
  });

  it('returns null for a plain text file, even if renamed to .mp3', () => {
    expect(detectAudioType(Buffer.from('não sou um áudio', 'utf-8'))).toBeNull();
  });

  it('returns null for an empty buffer', () => {
    expect(detectAudioType(Buffer.alloc(0))).toBeNull();
  });
});
