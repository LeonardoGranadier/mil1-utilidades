import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import JSZip from 'jszip';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

interface JobStatusBody {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
  note?: string;
}

const testDir = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name: string) => readFileSync(path.join(testDir, 'fixtures', name));

async function pollUntilTerminal(app: INestApplication<App>, statusUrl: string, timeoutMs: number): Promise<JobStatusBody> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const body = (await request(app.getHttpServer()).get(statusUrl).expect(200)).body as JobStatusBody;
    if (body.status === 'completed' || body.status === 'failed') return body;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Job em ${statusUrl} não terminou dentro de ${timeoutMs}ms`);
}

async function docxText(buffer: Buffer): Promise<string> {
  const xml = await (await JSZip.loadAsync(buffer)).file('word/document.xml')!.async('string');
  return [...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(' ');
}

// PDF → Word (ADR-093). A conversão real só roda com o serviço
// mil1-pdf-para-word configurado (PDF_TO_WORD_*) e um Redis — o CI não tem.
describe('PDF to-word (e2e)', () => {
  let app: INestApplication<App>;
  const hasService = !!(process.env.PDF_TO_WORD_URL && process.env.PDF_TO_WORD_USERNAME && process.env.PDF_TO_WORD_PASSWORD);

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  it('rejects a file that is not a PDF, and a request without a file', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/pdf/to-word')
      .attach('file', fixture('sample-document.docx'), { filename: 'disfarce.pdf' })
      .expect(400);
    const response = await request(app.getHttpServer()).post('/api/v1/pdf/to-word').expect(400);
    expect((response.body as { message: string }).message).toBe('Envie um arquivo.');
  });

  it('answers 503 right away (no job) when the converter is not configured', async () => {
    vi.stubEnv('PDF_TO_WORD_URL', '');
    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/to-word')
      .attach('file', fixture('pdf-to-word-relatorio.pdf'), { filename: 'a.pdf' })
      .expect(503);
    expect((response.body as { message: string }).message).toMatch(/indisponível/);
  });

  it('returns 404 for an unknown job', async () => {
    await request(app.getHttpServer()).get('/api/v1/pdf/to-word/nao-existe').expect(404);
    await request(app.getHttpServer()).get('/api/v1/pdf/to-word/nao-existe/result').expect(404);
  });

  describe.runIf(hasService)('real conversion via mil1-pdf-para-word (needs PDF_TO_WORD_* and REDIS_URL)', () => {
    async function convert(file: string): Promise<{ status: JobStatusBody; jobId: string }> {
      const enqueue = await request(app.getHttpServer())
        .post('/api/v1/pdf/to-word')
        .attach('file', fixture(file), { filename: 'Relatório final.pdf' })
        .expect(202);
      const { jobId } = enqueue.body as { jobId: string };
      return { jobId, status: await pollUntilTerminal(app, `/api/v1/pdf/to-word/${jobId}`, 90_000) };
    }

    async function download(jobId: string): Promise<Buffer> {
      const result = await request(app.getHttpServer())
        .get(`/api/v1/pdf/to-word/${jobId}/result`)
        .buffer(true)
        .parse((res, callback) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(200)
        .expect('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      return result.body as Buffer;
    }

    it('converts a PDF with text into a .docx with the text and the table, without a note', async () => {
      const { status, jobId } = await convert('pdf-to-word-relatorio.pdf');
      expect(status).toEqual({ status: 'completed' });
      const text = await docxText(await download(jobId));
      expect(text).toContain('Relatório de Vendas');
      expect(text).toContain('Nordeste');
      expect(text).toContain('R$ 101.750');
    }, 100_000);

    it('converts a scanned PDF through OCR and says so in the status note', async () => {
      const { status, jobId } = await convert('pdf-to-word-escaneado.pdf');
      expect(status.status).toBe('completed');
      expect(status.note).toMatch(/escaneado/);
      expect(await docxText(await download(jobId))).toContain('Relatório de Vendas');
    }, 100_000);

    it('explains a password-protected PDF', async () => {
      const { status } = await convert('pdf-to-word-com-senha.pdf');
      expect(status).toEqual({ status: 'failed', message: 'O PDF está protegido por senha. Remova a senha e tente de novo.' });
    }, 100_000);
  });
});
