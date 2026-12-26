import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateVideo, probeOutput } from '../../../test/helpers/generate-media.js';
import { convertVideo } from './convert-video.js';
import { extractAudioFromVideo } from './extract-audio.js';
import { extractVideoFrame } from './extract-video-frame.js';
import { muteVideo } from './mute-video.js';
import { MediaInputError, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';
import { speedMedia } from './speed-media.js';
import { trimMedia } from './trim-media.js';
import { videoToGif } from './video-to-gif.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s

// Vídeo de celular costuma ter o índice (moov) no fim do arquivo (ADR-125).
describe('videos with the index at the end of the file', () => {
  const video = generateVideo({ width: 320, height: 240, seconds: 2 });

  it('has the index after the media data', () => {
    expect(video.indexOf('moov')).toBeGreaterThan(video.indexOf('mdat'));
  });

  it.each([
    ['convert', () => convertVideo(video, 'mp4', 'low'), 2, true],
    ['mute', () => muteVideo(video), 2, false],
    ['trim', async () => (await trimMedia(video, 0.5, 1.5)).buffer, 1, true],
    ['speed', async () => (await speedMedia(video, 2)).buffer, 1, true],
  ] as const)('%s', async (_, run, seconds, hasAudio) => {
    const output = await run();
    const result = probeOutput(output, 'mp4');
    expect(result).toMatchObject({ width: 320, height: 240, hasAudio });
    expect(Math.abs(result.durationSeconds - seconds)).toBeLessThan(0.15);
    // O resultado sai com o índice no começo.
    expect(output.indexOf('moov')).toBeLessThan(output.indexOf('mdat'));
  });

  it('extracts the audio, a frame and a GIF', async () => {
    expect(probeOutput(await extractAudioFromVideo(video), 'mp3').durationSeconds).toBeGreaterThan(1.9);
    expect((await extractVideoFrame(video, 1)).subarray(1, 4).toString()).toBe('PNG');
    expect(probeOutput(await videoToGif(video), 'gif')).toMatchObject({ width: 320, height: 240 });
  });
});

describe('clear messages', () => {
  it('says when the video has no audio to extract', async () => {
    const silent = generateVideo({ width: 64, height: 64, seconds: 1, withAudio: false });
    await expect(extractAudioFromVideo(silent)).rejects.toThrow('Este vídeo não tem áudio.');
  });

  it('says when the trim starts after the end', async () => {
    await expect(trimMedia(SAMPLE_AUDIO, 5, 9)).rejects.toThrow('O início escolhido passa do fim do arquivo.');
  });

  it.each([
    ['too large', { timeoutMs: 20_000, maxOutputBytes: 2_000 }, 'O resultado ficou grande demais'],
    ['too slow', { timeoutMs: 1, maxOutputBytes: 1_000_000 }, 'O processamento demorou demais'],
  ])('stops a result that is %s', async (_, limits, message) => {
    const run = withMediaFiles([SAMPLE_AUDIO], (inputs, output) => runFfmpeg(inputs, output, { outputArgs: ['-f', 'wav'], ...limits }));
    await expect(run).rejects.toThrow(message);
    await expect(run).rejects.toBeInstanceOf(MediaInputError);
  });
});
