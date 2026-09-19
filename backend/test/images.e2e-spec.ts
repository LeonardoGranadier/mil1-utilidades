import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const testDir = path.dirname(fileURLToPath(import.meta.url));
// PNG real (gerado com Pillow) contendo o texto "HELLO WORLD", usado para
// testar o Tesseract de verdade, não só a validação de assinatura.
const REAL_PNG = readFileSync(path.join(testDir, 'fixtures/ocr-sample.png'));

describe('Images upload (e2e)', () => {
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

  it('accepts a valid PNG (real magic bytes)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('file', Buffer.concat([PNG_SIGNATURE, Buffer.from('resto do arquivo')]), {
        filename: 'foto.png',
        contentType: 'image/png',
      })
      .expect(201)
      .expect(({ body }) => {
        if (body.detectedType !== 'image/png') {
          throw new Error(`expected detectedType image/png, got ${body.detectedType}`);
        }
      });
  });

  it('rejects a text file pretending to be a PNG (spoofed extension + Content-Type)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('file', Buffer.from('isto não é uma imagem'), {
        filename: 'fake.png',
        contentType: 'image/png',
      })
      .expect(400);
  });

  it('returns 400 (not 500) for the wrong form field name', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('arquivo', PNG_SIGNATURE, { filename: 'foto.png', contentType: 'image/png' })
      .expect(400);
  });

  it('returns 400 when no file is sent', () => {
    return request(app.getHttpServer()).post('/api/v1/images/upload').expect(400);
  });

  describe('OCR (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    interface OcrJobStatusBody {
      status: 'queued' | 'processing' | 'completed' | 'failed';
      text?: string;
      message?: string;
    }

    async function pollUntilTerminal(jobId: string, timeoutMs = 30_000): Promise<OcrJobStatusBody> {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const response = await request(app.getHttpServer()).get(`/api/v1/images/ocr/${jobId}`).expect(200);
        const body = response.body as OcrJobStatusBody;
        if (body.status === 'completed' || body.status === 'failed') {
          return body;
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      throw new Error(`Job ${jobId} não terminou dentro de ${timeoutMs}ms`);
    }

    it(
      'enfileira (202 + jobId) e o job termina completo com o texto extraído pelo Tesseract real',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/images/ocr')
          .attach('file', REAL_PNG, { filename: 'hello.png', contentType: 'image/png' })
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        expect(jobId).toBeTruthy();

        const status = await pollUntilTerminal(jobId);

        expect(status.status).toBe('completed');
        if (typeof status.text !== 'string' || !status.text.toUpperCase().includes('HELLO')) {
          throw new Error(`expected recognizable text containing "HELLO", got "${status.text}"`);
        }
      },
      30_000,
    );

    it('rejects a spoofed file the same way as /upload (validado antes de enfileirar)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/images/ocr')
        .attach('file', Buffer.from('isto não é uma imagem'), { filename: 'fake.png', contentType: 'image/png' })
        .expect(400);
    });

    it(
      'enfileira uma imagem com assinatura PNG válida mas conteúdo ilegível e o job termina "failed" com mensagem segura',
      async () => {
        const garbage = Buffer.concat([PNG_SIGNATURE, Buffer.from('isto não é um PNG de verdade, só os 8 bytes iniciais batem')]);

        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/images/ocr')
          .attach('file', garbage, { filename: 'garbage.png', contentType: 'image/png' })
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        const status = await pollUntilTerminal(jobId);

        expect(status.status).toBe('failed');
        expect(status.message).toBe('Não foi possível processar a imagem.');
      },
      30_000,
    );

    it('returns 404 for an unknown jobId', () => {
      return request(app.getHttpServer()).get('/api/v1/images/ocr/nao-existe').expect(404);
    });
  });
});
