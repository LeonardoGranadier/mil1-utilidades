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
const SAMPLE_VIDEO = readFileSync(path.join(testDir, 'fixtures/sample-video.mp4'));

describe('Video (e2e)', () => {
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

  describe('extract-audio', () => {
    it('extracts a real MP3 audio track from a real video', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/media/extract-audio')
        .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
        .expect(201)
        .expect('Content-Type', 'audio/mpeg');

      const audio = response.body as Buffer;
      const startsWithId3 = audio.subarray(0, 3).toString('ascii') === 'ID3';
      const startsWithFrameSync = audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0;
      if (!startsWithId3 && !startsWithFrameSync) {
        throw new Error('response body is not a valid MP3');
      }
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/media/extract-audio')
        .attach('file', Buffer.from('não sou um vídeo'), { filename: 'fake.mp4', contentType: 'video/mp4' })
        .expect(400);
    });

    it('rejects a corrupted video with a valid signature but garbage content', () => {
      const corrupted = Buffer.concat([Buffer.from([0x00, 0x00, 0x00, 0x20]), Buffer.from('ftypisom'), Buffer.alloc(100, 1)]);

      return request(app.getHttpServer())
        .post('/api/v1/media/extract-audio')
        .attach('file', corrupted, { filename: 'corrupt.mp4', contentType: 'video/mp4' })
        .expect(500);
    });

    it('returns 400 when no file is sent', () => {
      return request(app.getHttpServer()).post('/api/v1/media/extract-audio').expect(400);
    });
  });
});
