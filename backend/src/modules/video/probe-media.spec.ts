import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateVideo } from '../../../test/helpers/generate-media.js';
import { probeMediaFile } from './probe-media.js';
import { withMediaFiles } from './run-ffmpeg.js';

const probeMediaBuffer = (buffer: Buffer) => withMediaFiles([buffer], ([inputPath]) => probeMediaFile(inputPath));

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4')); // 3s, 320x240, 15fps

describe('probeMediaFile', () => {
  it('reads resolution, fps, duration and both tracks of a real video', async () => {
    const probe = await probeMediaBuffer(SAMPLE_VIDEO);

    expect(probe).toMatchObject({ hasVideo: true, hasAudio: true, width: 320, height: 240, frameRate: '15/1' });
    expect(probe.durationSeconds).toBeGreaterThan(2.8);
    expect(probe.durationSeconds).toBeLessThan(3.3);
  });

  it('detects a video without an audio track', async () => {
    const probe = await probeMediaBuffer(generateVideo({ width: 320, height: 240, seconds: 1, withAudio: false }));

    expect(probe.hasVideo).toBe(true);
    expect(probe.hasAudio).toBe(false);
  }, 30_000);

  it('detects an audio-only file', async () => {
    const probe = await probeMediaBuffer(SAMPLE_AUDIO);

    expect(probe).toMatchObject({ hasVideo: false, hasAudio: true, width: null, height: null, frameRate: null });
  });

  it('rejects something that is not media', async () => {
    await expect(probeMediaBuffer(Buffer.from('não sou mídia'))).rejects.toThrow();
  });
});
