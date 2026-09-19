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

interface FileJobStatusBody {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
}

// Mesmo padrão de polling de audio.e2e-spec.ts (transcribe), reaproveitado
// para os jobs de resultado em arquivo do vídeo (ADR-020).
async function pollUntilTerminal(app: INestApplication<App>, statusUrl: string, timeoutMs = 30_000): Promise<FileJobStatusBody> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const response = await request(app.getHttpServer()).get(statusUrl).expect(200);
    const body = response.body as FileJobStatusBody;
    if (body.status === 'completed' || body.status === 'failed') {
      return body;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Job em ${statusUrl} não terminou dentro de ${timeoutMs}ms`);
}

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

  describe('extract-audio (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    it(
      'enfileira (202 + jobId) e o job termina completo com um MP3 real',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/media/extract-audio')
          .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        expect(jobId).toBeTruthy();

        const status = await pollUntilTerminal(app, `/api/v1/media/extract-audio/${jobId}`);
        expect(status.status).toBe('completed');

        const result = await request(app.getHttpServer())
          .get(`/api/v1/media/extract-audio/${jobId}/result`)
          .expect(200)
          .expect('Content-Type', 'audio/mpeg');

        const audio = result.body as Buffer;
        const startsWithId3 = audio.subarray(0, 3).toString('ascii') === 'ID3';
        const startsWithFrameSync = audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0;
        if (!startsWithId3 && !startsWithFrameSync) {
          throw new Error('response body is not a valid MP3');
        }
      },
      30_000,
    );

    it('rejects a spoofed file (validado antes de enfileirar)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/media/extract-audio')
        .attach('file', Buffer.from('não sou um vídeo'), { filename: 'fake.mp4', contentType: 'video/mp4' })
        .expect(400);
    });

    it(
      'enfileira um vídeo com assinatura válida mas conteúdo corrompido e o job termina "failed"',
      async () => {
        const corrupted = Buffer.concat([Buffer.from([0x00, 0x00, 0x00, 0x20]), Buffer.from('ftypisom'), Buffer.alloc(100, 1)]);

        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/media/extract-audio')
          .attach('file', corrupted, { filename: 'corrupt.mp4', contentType: 'video/mp4' })
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        const status = await pollUntilTerminal(app, `/api/v1/media/extract-audio/${jobId}`);

        expect(status.status).toBe('failed');
      },
      30_000,
    );

    it('returns 400 when no file is sent', () => {
      return request(app.getHttpServer()).post('/api/v1/media/extract-audio').expect(400);
    });

    it('returns 404 for an unknown jobId (status and result)', async () => {
      await request(app.getHttpServer()).get('/api/v1/media/extract-audio/nao-existe').expect(404);
      await request(app.getHttpServer()).get('/api/v1/media/extract-audio/nao-existe/result').expect(404);
    });
  });

  describe('convert-video (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    it(
      'enfileira, converte para WebM real e o resultado fica disponível via /result',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/media/convert-video')
          .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
          .field('format', 'webm')
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        const status = await pollUntilTerminal(app, `/api/v1/media/convert-video/${jobId}`);
        expect(status.status).toBe('completed');

        const result = await request(app.getHttpServer())
          .get(`/api/v1/media/convert-video/${jobId}/result`)
          .expect(200)
          .expect('Content-Type', 'video/webm');

        const webmSignature = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);
        if (!(result.body as Buffer).subarray(0, 4).equals(webmSignature)) {
          throw new Error('response body is not a valid WebM');
        }
      },
      30_000,
    );

    it(
      'converts a real video to MP4 with a quality preset',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/media/convert-video')
          .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
          .field('format', 'mp4')
          .field('quality', 'low')
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        const status = await pollUntilTerminal(app, `/api/v1/media/convert-video/${jobId}`);
        expect(status.status).toBe('completed');

        const result = await request(app.getHttpServer())
          .get(`/api/v1/media/convert-video/${jobId}/result`)
          .expect(200)
          .expect('Content-Type', 'video/mp4');

        if ((result.body as Buffer).subarray(4, 8).toString('ascii') !== 'ftyp') {
          throw new Error('response body is not a valid MP4');
        }
      },
      30_000,
    );

    it('rejects an invalid target format', () => {
      return request(app.getHttpServer())
        .post('/api/v1/media/convert-video')
        .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
        .field('format', 'avi')
        .expect(400);
    });

    it('rejects an invalid quality preset', () => {
      return request(app.getHttpServer())
        .post('/api/v1/media/convert-video')
        .attach('file', SAMPLE_VIDEO, { filename: 'video.mp4', contentType: 'video/mp4' })
        .field('format', 'mp4')
        .field('quality', 'ultra')
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/media/convert-video')
        .attach('file', Buffer.from('não sou um vídeo'), { filename: 'fake.mp4', contentType: 'video/mp4' })
        .field('format', 'mp4')
        .expect(400);
    });

    it('returns 404 for an unknown jobId (status and result)', async () => {
      await request(app.getHttpServer()).get('/api/v1/media/convert-video/nao-existe').expect(404);
      await request(app.getHttpServer()).get('/api/v1/media/convert-video/nao-existe/result').expect(404);
    });
  });
});
