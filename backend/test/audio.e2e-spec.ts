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

// WAV válido de silêncio com 26 MB (PCM 16-bit mono 16 kHz): passa da
// assinatura de áudio, mas fica acima do limite de transcrição (25 MB).
const OVERSIZED_WAV = (() => {
  const dataSize = 26 * 1024 * 1024;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(16_000, 24);
  header.writeUInt32LE(32_000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, Buffer.alloc(dataSize)]);
})();

interface TranscriptionJobStatusBody {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  text?: string;
  message?: string;
}

// basePath aponta pro recurso (ex.: "/api/v1/audio/transcribe" ou
// "/api/v1/audio/convert") — reaproveitado tanto pelo job de texto
// (transcribe) quanto pelo de arquivo (convert, ADR-020); "text" só existe
// de verdade na resposta de transcribe, mas não atrapalha convert (fica undefined).
async function pollUntilTerminal(
  app: INestApplication<App>,
  jobId: string,
  basePath = '/api/v1/audio/transcribe',
  timeoutMs = 50_000,
): Promise<TranscriptionJobStatusBody> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const response = await request(app.getHttpServer()).get(`${basePath}/${jobId}`).expect(200);
    const body = response.body as TranscriptionJobStatusBody;
    if (body.status === 'completed' || body.status === 'failed') {
      return body;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Job ${jobId} não terminou dentro de ${timeoutMs}ms`);
}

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

  describe('convert (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    it(
      'enfileira (202 + jobId) e o job termina completo com um MP3 real',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/audio/convert')
          .attach('file', SAMPLE_AUDIO, { filename: 'audio.wav', contentType: 'audio/wav' })
          .field('format', 'mp3')
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        expect(jobId).toBeTruthy();

        const status = await pollUntilTerminal(app, jobId, '/api/v1/audio/convert');
        expect(status.status).toBe('completed');

        const result = await request(app.getHttpServer())
          .get(`/api/v1/audio/convert/${jobId}/result`)
          .expect(200)
          .expect('Content-Type', 'audio/mpeg');

        const mp3 = result.body as Buffer;
        if (mp3.subarray(0, 3).toString('ascii') !== 'ID3') {
          throw new Error('response body is not a valid MP3');
        }
      },
      30_000,
    );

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

    it('returns 404 for an unknown jobId (status and result)', async () => {
      await request(app.getHttpServer()).get('/api/v1/audio/convert/nao-existe').expect(404);
      await request(app.getHttpServer()).get('/api/v1/audio/convert/nao-existe/result').expect(404);
    });
  });

  describe('transcribe (fila BullMQ, ADR-019 — precisa de um Redis real em REDIS_URL)', () => {
    it(
      'enfileira (202 + jobId) e o job termina completo com o texto transcrito',
      async () => {
        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/audio/transcribe')
          .attach('file', SPEECH_SAMPLE, { filename: 'speech.wav', contentType: 'audio/wav' })
          .field('language', 'en')
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        expect(jobId).toBeTruthy();

        const result = await pollUntilTerminal(app, jobId);

        expect(result.status).toBe('completed');
        expect(result.text?.toLowerCase()).toContain('wikipedia');
      },
      60_000,
    );

    it(
      'enfileira um áudio corrompido e o job termina "failed" com mensagem segura',
      async () => {
        const corrupted = Buffer.concat([
          Buffer.from('RIFF', 'ascii'),
          Buffer.alloc(4),
          Buffer.from('WAVE', 'ascii'),
          Buffer.alloc(100, 1),
        ]);

        const enqueueResponse = await request(app.getHttpServer())
          .post('/api/v1/audio/transcribe')
          .attach('file', corrupted, { filename: 'corrupted.wav', contentType: 'audio/wav' })
          .expect(202);

        const { jobId } = enqueueResponse.body as { jobId: string };
        const result = await pollUntilTerminal(app, jobId);

        expect(result.status).toBe('failed');
        expect(result.message).toBe('Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.');
      },
      60_000,
    );

    it('returns 404 for an unknown jobId', () => {
      return request(app.getHttpServer()).get('/api/v1/audio/transcribe/nao-existe').expect(404);
    });

    it('rejects a spoofed file (validado antes de enfileirar)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audio/transcribe')
        .attach('file', Buffer.from('não sou um áudio'), { filename: 'fake.wav', contentType: 'audio/wav' })
        .expect(400);
    });

    it('returns 400 when no file is sent', () => {
      return request(app.getHttpServer()).post('/api/v1/audio/transcribe').expect(400);
    });

    // ADR-078: a OpenAI (produção) recusa acima de 25 MB — o limite de
    // transcrição/legenda é menor que o geral de áudio (50 MB).
    it.each(['transcribe', 'subtitle'])('recusa na hora (413) um áudio acima de 25 MB em /audio/%s', async (endpoint) => {
      await request(app.getHttpServer())
        .post(`/api/v1/audio/${endpoint}`)
        .attach('file', OVERSIZED_WAV, { filename: 'grande.wav', contentType: 'audio/wav' })
        .expect(413);
    });

    it('o limite de 25 MB não vale para /audio/convert (continua 50 MB)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audio/convert')
        .attach('file', OVERSIZED_WAV, { filename: 'grande.wav', contentType: 'audio/wav' })
        .field('format', 'mp3')
        .expect(202);
    });

    describe('status polling não é bloqueado pelo limite global de requisições', () => {
      let lowLimitApp: INestApplication<App>;

      beforeEach(async () => {
        // Mesmo motivo do describe "rate limiting" em app.e2e-spec.ts: lido
        // dentro de uma factory (ThrottlerModule.forRootAsync), reavaliada
        // a cada .compile() — só afeta esta app de teste.
        process.env.RATE_LIMIT_MAX = '3';
        process.env.RATE_LIMIT_TTL_SECONDS = '60';

        const moduleFixture: TestingModule = await Test.createTestingModule({
          imports: [AppModule],
        }).compile();

        lowLimitApp = moduleFixture.createNestApplication();
        lowLimitApp.setGlobalPrefix('api/v1');
        lowLimitApp.useGlobalFilters(new AllExceptionsFilter());
        await lowLimitApp.init();
      });

      afterEach(async () => {
        await lowLimitApp.close();
        delete process.env.RATE_LIMIT_MAX;
        delete process.env.RATE_LIMIT_TTL_SECONDS;
      });

      it('permite mais consultas de status do que o limite global (ADR-016) permitiria', async () => {
        // RATE_LIMIT_MAX=3 rejeitaria a 4ª requisição em qualquer outra rota
        // — aqui, o tier próprio (@Throttle, limit: 300) do endpoint de
        // status ignora o limite global.
        for (let i = 0; i < 5; i++) {
          await request(lowLimitApp.getHttpServer()).get('/api/v1/audio/transcribe/qualquer-id').expect(404);
        }
      });
    });
  });
});
