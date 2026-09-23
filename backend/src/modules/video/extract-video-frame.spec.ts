import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractVideoFrame } from './extract-video-frame.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4')); // 3s

describe('extractVideoFrame', () => {
  it('extracts a real PNG frame at a valid timestamp', async () => {
    const frame = await extractVideoFrame(SAMPLE_VIDEO, '1');

    expect(frame.length).toBeGreaterThan(0);
    // Assinatura PNG.
    expect(frame.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  }, 30_000);

  it('throws a clear error for a timestamp beyond the video duration (ffmpeg exits 0 with empty output for this case — confirmed testing)', async () => {
    await expect(extractVideoFrame(SAMPLE_VIDEO, '999')).rejects.toThrow(
      'Não foi possível extrair um frame nesse instante — verifique se ele está dentro da duração do vídeo.',
    );
  }, 15_000);
});
