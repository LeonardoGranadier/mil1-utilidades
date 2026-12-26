import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateVideo, probeOutput } from '../../../test/helpers/generate-media.js';
import { buildVideoConcatGraph, mergeMedia } from './merge-media.js';
import type { MediaProbe } from './probe-media.js';
import { withMediaFiles } from './run-ffmpeg.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s
const SPEECH_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/speech-sample.wav')); // 6s
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4')); // 3s

describe('mergeMedia', () => {
  it('merges 2 real audio files into one longer real MP3', async () => {
    const result = await mergeMedia([SAMPLE_AUDIO, SPEECH_AUDIO]);

    expect(result.contentType).toBe('audio/mpeg');
    expect(result.extension).toBe('mp3');
    expect(result.buffer.length).toBeGreaterThan(0);
  }, 30_000);

  it('merges 2 real video files into one longer real MP4', async () => {
    const result = await mergeMedia([SAMPLE_VIDEO, SAMPLE_VIDEO]);

    expect(result.contentType).toBe('video/mp4');
    expect(result.extension).toBe('mp4');
    expect(result.buffer.length).toBeGreaterThan(0);
  }, 30_000);

  it('rejects fewer than 2 files', async () => {
    await expect(mergeMedia([SAMPLE_AUDIO])).rejects.toThrow('Envie pelo menos 2 arquivos para juntar.');
  });

  it('rejects mixing audio and video', async () => {
    await expect(mergeMedia([SAMPLE_AUDIO, SAMPLE_VIDEO])).rejects.toThrow(
      'Todos os arquivos precisam ser do mesmo tipo (só áudios, ou só vídeos) para serem juntados.',
    );
  });

  // ADR-078: antes, resoluções/fps diferentes e vídeo sem áudio quebravam o `concat`.
  it('merges videos of different resolutions and fps, keeping the first one\'s resolution', async () => {
    const result = await mergeMedia([
      generateVideo({ width: 640, height: 360, seconds: 2 }),
      generateVideo({ width: 1280, height: 720, seconds: 2, fps: 30 }),
      generateVideo({ width: 360, height: 640, seconds: 1 }), // vertical: encaixado com faixas pretas
    ]);

    const output = probeOutput(result.buffer, 'mp4');
    expect(output.width).toBe(640);
    expect(output.height).toBe(360);
    expect(output.hasAudio).toBe(true);
    expect(output.durationSeconds).toBeGreaterThan(4.8);
    expect(output.durationSeconds).toBeLessThan(5.5);
  }, 60_000);

  it('merges a video without audio with one that has audio (silence fills the gap)', async () => {
    const result = await mergeMedia([
      generateVideo({ width: 320, height: 240, seconds: 2 }),
      generateVideo({ width: 320, height: 240, seconds: 2, withAudio: false }),
    ]);

    const output = probeOutput(result.buffer, 'mp4');
    expect(output.hasAudio).toBe(true);
    expect(output.durationSeconds).toBeGreaterThan(3.8);
    expect(output.durationSeconds).toBeLessThan(4.5);
  }, 60_000);

  it('merges videos that all lack audio into a video without an audio track', async () => {
    const silent = generateVideo({ width: 320, height: 240, seconds: 1, withAudio: false });
    const result = await mergeMedia([silent, silent]);

    const output = probeOutput(result.buffer, 'mp4');
    expect(output.hasAudio).toBe(false);
    expect(output.durationSeconds).toBeGreaterThan(1.8);
    expect(output.durationSeconds).toBeLessThan(2.3);
  }, 60_000);
});

describe('buildVideoConcatGraph', () => {
  const probe = (overrides: Partial<MediaProbe> = {}): MediaProbe => ({
    hasVideo: true,
    hasAudio: true,
    width: 640,
    height: 360,
    frameRate: '25/1',
    durationSeconds: 2,
    ...overrides,
  });

  it('rounds odd dimensions down to even (libx264/yuv420p) and falls back to 30 fps', () => {
    const { filter } = buildVideoConcatGraph([probe({ width: 641, height: 361, frameRate: null }), probe()]);

    expect(filter).toContain('scale=640:360:');
    expect(filter).toContain('fps=30,');
  });

  it('rejects inputs it cannot read as video', () => {
    expect(() => buildVideoConcatGraph([probe(), probe({ hasVideo: false })])).toThrow(
      'Não foi possível ler a imagem de algum dos vídeos.',
    );
  });

  it('rejects a silent segment whose duration is unknown (silence needs a length)', () => {
    expect(() => buildVideoConcatGraph([probe(), probe({ hasAudio: false, durationSeconds: null })])).toThrow(
      'Não foi possível ler a duração de algum dos vídeos.',
    );
  });
});

it('keeps the result upright when the first video was recorded in portrait', async () => {
  const landscape = generateVideo({ width: 320, height: 240, seconds: 1 });
  const portrait = await withMediaFiles([landscape], async ([inputPath], outputPath) => {
    execFileSync('ffmpeg', ['-v', 'error', '-display_rotation', '90', '-i', inputPath, '-c', 'copy', '-f', 'mp4', outputPath]);
    return readFileSync(outputPath);
  });
  expect(probeOutput((await mergeMedia([portrait, landscape])).buffer, 'mp4')).toMatchObject({ width: 240, height: 320 });
}, 20_000);
