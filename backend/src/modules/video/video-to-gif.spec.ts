import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { videoToGif } from './video-to-gif.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4'));

describe('videoToGif', () => {
  it('converts a real video into a real animated GIF', async () => {
    const gif = await videoToGif(SAMPLE_VIDEO);

    expect(gif.length).toBeGreaterThan(0);
    // Assinatura GIF: "GIF87a" ou "GIF89a".
    expect(gif.subarray(0, 3).toString('ascii')).toBe('GIF');
  }, 30_000);

  it('throws a safe error for a corrupted video', async () => {
    await expect(videoToGif(Buffer.from('not a real video'))).rejects.toThrow();
  }, 15_000);
});
