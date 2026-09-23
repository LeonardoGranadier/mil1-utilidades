import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeMedia } from './merge-media.js';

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
});
