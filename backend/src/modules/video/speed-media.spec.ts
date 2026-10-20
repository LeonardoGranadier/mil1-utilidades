import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { generateVideo, probeOutput } from '../../../test/helpers/generate-media.js';
import { speedMedia } from './speed-media.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4')); // 3s

function realDurationSeconds(buffer: Buffer, extension: string): number {
  const tempPath = path.join(tmpdir(), `speed-test-${randomUUID()}.${extension}`);
  writeFileSync(tempPath, buffer);
  try {
    const output = execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      tempPath,
    ]).toString('utf-8');
    return Number(output.trim());
  } finally {
    unlinkSync(tempPath);
  }
}

describe('speedMedia', () => {
  it('doubles the speed of a real audio file (duration roughly halves)', async () => {
    const result = await speedMedia(SAMPLE_AUDIO, 2.0);
    expect(result.contentType).toBe('audio/mpeg');

    const duration = realDurationSeconds(result.buffer, 'mp3');
    expect(duration).toBeGreaterThan(0.8);
    expect(duration).toBeLessThan(1.3);
  }, 30_000);

  it('halves the speed of a real video (duration roughly doubles)', async () => {
    const result = await speedMedia(SAMPLE_VIDEO, 0.5);
    expect(result.contentType).toBe('video/mp4');

    const duration = realDurationSeconds(result.buffer, 'mp4');
    expect(duration).toBeGreaterThan(5);
    expect(duration).toBeLessThan(7);
  }, 30_000);

  // ADR-078: antes, `[0:a]atempo` quebrava quando o vídeo não tinha áudio.
  it('doubles the speed of a video without an audio track (output stays without audio)', async () => {
    const result = await speedMedia(generateVideo({ width: 320, height: 240, seconds: 2, withAudio: false }), 2.0);

    const output = probeOutput(result.buffer, 'mp4');
    expect(output.hasAudio).toBe(false);
    expect(output.durationSeconds).toBeGreaterThan(0.8);
    expect(output.durationSeconds).toBeLessThan(1.3);
  }, 30_000);

  it('rejects a factor outside 0.5-2.0 without spawning ffmpeg', async () => {
    await expect(speedMedia(SAMPLE_AUDIO, 3)).rejects.toThrow('O fator de velocidade deve estar entre 0.5 e 2.');
    await expect(speedMedia(SAMPLE_AUDIO, 0.1)).rejects.toThrow('O fator de velocidade deve estar entre 0.5 e 2.');
  });
});
