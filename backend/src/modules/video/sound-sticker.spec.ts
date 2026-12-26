import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AllExceptionsFilter } from '../../common/filters/all-exceptions.filter.js';
import { HeavyJobModule } from '../../common/queue/heavy-job.module.js';
import { probeMediaFile } from './probe-media.js';
import { withMediaFiles } from './run-ffmpeg.js';
import { createSoundSticker, SoundStickerInputError } from './sound-sticker.js';
import { VideoModule } from './video.module.js';

const probeMediaBuffer = (buffer: Buffer) => withMediaFiles([buffer], ([inputPath]) => probeMediaFile(inputPath));

const fixtures = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../test/fixtures');
const IMAGE = readFileSync(path.join(fixtures, 'ocr-sample.png'));
const AUDIO = readFileSync(path.join(fixtures, 'speech-sample.wav'));

describe('createSoundSticker', () => {
  it('creates a short square MP4 with sound', async () => {
    const video = await createSoundSticker(IMAGE, AUDIO, 0, 1);
    expect(await probeMediaBuffer(video)).toMatchObject({ hasVideo: true, hasAudio: true, width: 640, height: 640 });
    expect((await probeMediaBuffer(video)).durationSeconds).toBeCloseTo(1, 0);
    // Índice no começo (faststart): a galeria abre sem baixar tudo.
    expect(video.indexOf('moov')).toBeLessThan(video.indexOf('mdat'));
  }, 30_000);

  it('ends with the audio when it is shorter than asked', async () => {
    const total = (await probeMediaBuffer(AUDIO)).durationSeconds!;
    const start = Math.max(0, total - 1);
    const video = await createSoundSticker(IMAGE, AUDIO, start, 10);
    expect((await probeMediaBuffer(video)).durationSeconds!).toBeLessThan(total - start + 0.3);
  }, 30_000);

  it('explains a start past the end, and refuses broken files', async () => {
    await expect(createSoundSticker(IMAGE, AUDIO, 9999, 5)).rejects.toThrow(SoundStickerInputError);
    await expect(createSoundSticker(Buffer.from('texto'), AUDIO, 0, 5)).rejects.toThrow(SoundStickerInputError);
    await expect(createSoundSticker(IMAGE.subarray(0, 40), AUDIO, 0, 5)).rejects.toThrow();
  }, 30_000);
});

// Precisa de um Redis real em REDIS_URL, como as outras filas.
describe('POST /media/sound-sticker', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [HeavyJobModule, VideoModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });
  afterAll(() => app.close());

  const post = () => request(app.getHttpServer()).post('/media/sound-sticker');

  it('processes the job and returns the MP4', async () => {
    const { body } = await post().field('duration', '1').attach('image', IMAGE, 'a.png').attach('audio', AUDIO, 'a.wav').expect(202);
    const url = `/media/sound-sticker/${(body as { jobId: string }).jobId}`;
    await vi.waitFor(
      async () => expect((await request(app.getHttpServer()).get(url)).body).toMatchObject({ status: 'completed' }),
      { timeout: 25_000, interval: 200 },
    );
    await request(app.getHttpServer()).get(`${url}/result`).expect(200).expect('Content-Type', 'video/mp4');
  }, 30_000);

  it('refuses missing, swapped or oversized input with a clear message', async () => {
    const missing = await post().attach('image', IMAGE, 'a.png').expect(400);
    expect(missing.body).toMatchObject({ message: 'Envie uma imagem e um áudio.' });
    await post().attach('image', AUDIO, 'a.png').attach('audio', IMAGE, 'a.wav').expect(400);
    const long = await post().field('duration', '11').attach('image', IMAGE, 'a.png').attach('audio', AUDIO, 'a.wav').expect(400);
    expect(JSON.stringify(long.body)).toContain('entre 1 e 10 segundos');
    const bigImage = Buffer.concat([IMAGE, Buffer.alloc(11 * 1024 * 1024)]);
    await post().attach('image', bigImage, 'a.png').attach('audio', AUDIO, 'a.wav').expect(413);
  });
});
