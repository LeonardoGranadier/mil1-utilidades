import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trimMedia } from './trim-media.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4')); // 3s

describe('trimMedia', () => {
  it('trims a real audio file and returns a real MP3', async () => {
    const result = await trimMedia(SAMPLE_AUDIO, '0.2', '1.5');

    expect(result.contentType).toBe('audio/mpeg');
    expect(result.extension).toBe('mp3');
    expect(result.buffer.length).toBeGreaterThan(0);
    expect(result.buffer.subarray(0, 3).toString('ascii')).not.toBe('');
  }, 30_000);

  it('trims a real video file and returns a real MP4', async () => {
    const result = await trimMedia(SAMPLE_VIDEO, '0.5', '2');

    expect(result.contentType).toBe('video/mp4');
    expect(result.extension).toBe('mp4');
    expect(result.buffer.length).toBeGreaterThan(0);
  }, 30_000);

  it('rejects a file that is neither audio nor video', async () => {
    await expect(trimMedia(Buffer.from('not media'), '0', '1')).rejects.toThrow(
      'Arquivo não reconhecido como um áudio ou vídeo válido.',
    );
  });
});
