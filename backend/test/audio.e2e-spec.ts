import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.join(testDir, 'fixtures/sample-audio.wav'));
const SPEECH_SAMPLE = readFileSync(path.join(testDir, 'fixtures/speech-sample.wav'));

describe('Audio (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('convert', () => {
    it('converts a real WAV to a real MP3', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/audio/convert')
        .attach('file', SAMPLE_AUDIO, { filename: 'audio.wav', contentType: 'audio/wav' })
        .field('format', 'mp3')
        .expect(201)
        .expect('Content-Type', 'audio/mpeg');

      const mp3 = response.body as Buffer;
      if (mp3.subarray(0, 3).toString('ascii') !== 'ID3') {
        throw new Error('response body is not a valid MP3');
      }
    });

    it('rejects an invalid target format', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audio/convert')
        .attach('file', SAMPLE_AUDIO, { filename: 'audio.wav', contentType: 'audio/wav' })
        .field('format', 'flac')
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audio/convert')
        .attach('file', Buffer.from('não sou um áudio'), { filename: 'fake.wav', contentType: 'audio/wav' })
        .field('format', 'mp3')
        .expect(400);
    });

    it('returns 400 when no file is sent', () => {
      return request(app.getHttpServer()).post('/api/v1/audio/convert').field('format', 'mp3').expect(400);
    });
  });

  describe('transcribe', () => {
    it(
      'transcribes real speech audio to text',
      async () => {
        const response = await request(app.getHttpServer())
          .post('/api/v1/audio/transcribe')
          .attach('file', SPEECH_SAMPLE, { filename: 'speech.wav', contentType: 'audio/wav' })
          .field('language', 'en')
          .expect(201);

        const body = response.body as { text: string };
        if (!body.text.toLowerCase().includes('wikipedia')) {
          throw new Error(`unexpected transcription: ${body.text}`);
        }
      },
      60_000,
    );

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audio/transcribe')
        .attach('file', Buffer.from('não sou um áudio'), { filename: 'fake.wav', contentType: 'audio/wav' })
        .expect(400);
    });

    it('returns 400 when no file is sent', () => {
      return request(app.getHttpServer()).post('/api/v1/audio/transcribe').expect(400);
    });
  });
});
