import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import JSZip from 'jszip';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

async function createTestPdf(pageCount: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    doc.addPage();
  }
  return Buffer.from(await doc.save());
}

interface FileJobStatusBody {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
}

// Mesmo padrão de polling de audio.e2e-spec.ts (transcribe) — reaproveitado
// aqui para os jobs de resultado em ARQUIVO (to-image/compress, ADR-020),
// que além do status precisam buscar o resultado num segundo endpoint.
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

const testDir = path.dirname(fileURLToPath(import.meta.url));
// Mesma fixture PNG real usada pelos testes de OCR (images.e2e-spec.ts).
const REAL_PNG = readFileSync(path.join(testDir, 'fixtures/ocr-sample.png'));

describe('PDF merge (e2e)', () => {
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

  it('merges two real PDFs and returns a downloadable application/pdf', async () => {
    const pdfA = await createTestPdf(2);
    const pdfB = await createTestPdf(3);

    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/merge')
      .attach('files', pdfA, { filename: 'a.pdf', contentType: 'application/pdf' })
      .attach('files', pdfB, { filename: 'b.pdf', contentType: 'application/pdf' })
      .expect(201)
      .expect('Content-Type', 'application/pdf');

    const merged = await PDFDocument.load(response.body as Buffer);
    if (merged.getPageCount() !== 5) {
      throw new Error(`expected 5 pages, got ${merged.getPageCount()}`);
    }
  });

  it('rejects a single file', () => {
    return request(app.getHttpServer())
      .post('/api/v1/pdf/merge')
      .attach('files', Buffer.from('%PDF-1.4\n'), { filename: 'a.pdf', contentType: 'application/pdf' })
      .expect(400);
  });

  it('rejects a spoofed file pretending to be a PDF', async () => {
    const pdfA = await createTestPdf(1);

    return request(app.getHttpServer())
      .post('/api/v1/pdf/merge')
      .attach('files', pdfA, { filename: 'a.pdf', contentType: 'application/pdf' })
      .attach('files', Buffer.from('isto não é um PDF'), { filename: 'fake.pdf', contentType: 'application/pdf' })
      .expect(400);
  });

  describe('select-pages', () => {
    it('extracts the requested pages and returns a downloadable application/pdf', async () => {
      const pdf = await createTestPdf(5);

      const response = await request(app.getHttpServer())
        .post('/api/v1/pdf/select-pages')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('pages', '2-4')
        .expect(201)
        .expect('Content-Type', 'application/pdf');

      const result = await PDFDocument.load(response.body as Buffer);
      if (result.getPageCount() !== 3) {
        throw new Error(`expected 3 pages, got ${result.getPageCount()}`);
      }
    });

    it('rejects an out-of-range page', async () => {
      const pdf = await createTestPdf(3);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/select-pages')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('pages', '10')
        .expect(400);
    });

    it('rejects a missing "pages" field', async () => {
      const pdf = await createTestPdf(3);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/select-pages')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/select-pages')
        .attach('file', Buffer.from('isto não é um PDF'), { filename: 'fake.pdf', contentType: 'application/pdf' })
        .field('pages', '1')
        .expect(400);
    });
  });

  describe('split', () => {
    it('splits a PDF into multiple PDFs inside a downloadable application/zip', async () => {
      const pdf = await createTestPdf(7);

      const response = await request(app.getHttpServer())
        .post('/api/v1/pdf/split')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('groups', '1-3;4-6;7')
        // supertest/superagent só buffina a resposta como Buffer de verdade
        // para audio/font/image/video (e alguns tipos com parser registrado,
        // como application/pdf) — "application/zip" cai no parser de texto
        // por padrão e corrompe os bytes binários. Confirmado testando um
        // servidor HTTP mínimo isolado antes de assumir que era um bug do
        // endpoint. `.buffer(true).parse(...)` força o buffer bruto.
        .buffer(true)
        .parse((res, callback) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(201)
        .expect('Content-Type', 'application/zip');

      const zip = await JSZip.loadAsync(response.body as Buffer);
      if (Object.keys(zip.files).length !== 3) {
        throw new Error(`expected 3 files in the zip, got ${Object.keys(zip.files).length}`);
      }

      const part1 = await PDFDocument.load(await zip.files['parte-1.pdf']!.async('nodebuffer'));
      if (part1.getPageCount() !== 3) {
        throw new Error(`expected 3 pages in parte-1.pdf, got ${part1.getPageCount()}`);
      }
    });

    it('rejects an out-of-range page in one of the groups', async () => {
      const pdf = await createTestPdf(3);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/split')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('groups', '1;10')
        .expect(400);
    });

    it('rejects a missing "groups" field', async () => {
      const pdf = await createTestPdf(3);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/split')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/split')
        .attach('file', Buffer.from('isto não é um PDF'), { filename: 'fake.pdf', contentType: 'application/pdf' })
        .field('groups', '1')
        .expect(400);
    });
  });

  describe('from-image', () => {
    it('converts a real PNG into a one-page PDF', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/pdf/from-image')
        .attach('file', REAL_PNG, { filename: 'foto.png', contentType: 'image/png' })
        .expect(201)
        .expect('Content-Type', 'application/pdf');

      const result = await PDFDocument.load(response.body as Buffer);
      if (result.getPageCount() !== 1) {
        throw new Error(`expected 1 page, got ${result.getPageCount()}`);
      }
    });

    it('rejects a WebP image (pdf-lib only embeds JPEG/PNG)', async () => {
      // Mesma assinatura WEBP usada em detect-image-type.spec.ts.
      const webp = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP', 'ascii')]);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/from-image')
        .attach('file', webp, { filename: 'foto.webp', contentType: 'image/webp' })
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/from-image')
        .attach('file', Buffer.from('isto não é uma imagem'), { filename: 'fake.png', contentType: 'image/png' })
        .expect(400);
    });
  });

  describe('to-image (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    it('enfileira (202 + jobId) e o job termina completo com uma imagem PNG real', async () => {
      const pdf = await createTestPdf(3);

      const enqueueResponse = await request(app.getHttpServer())
        .post('/api/v1/pdf/to-image')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('page', '2')
        .expect(202);

      const { jobId } = enqueueResponse.body as { jobId: string };
      expect(jobId).toBeTruthy();

      const status = await pollUntilTerminal(app, `/api/v1/pdf/to-image/${jobId}`);
      expect(status.status).toBe('completed');

      const result = await request(app.getHttpServer())
        .get(`/api/v1/pdf/to-image/${jobId}/result`)
        .expect(200)
        .expect('Content-Type', 'image/png');

      const png = result.body as Buffer;
      const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!png.subarray(0, 8).equals(pngSignature)) {
        throw new Error('response body is not a valid PNG');
      }
    });

    it('defaults to page 1 when no "page" field is given', async () => {
      const pdf = await createTestPdf(2);

      const enqueueResponse = await request(app.getHttpServer())
        .post('/api/v1/pdf/to-image')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .expect(202);

      const { jobId } = enqueueResponse.body as { jobId: string };
      const status = await pollUntilTerminal(app, `/api/v1/pdf/to-image/${jobId}`);
      expect(status.status).toBe('completed');

      await request(app.getHttpServer())
        .get(`/api/v1/pdf/to-image/${jobId}/result`)
        .expect(200)
        .expect('Content-Type', 'image/png');
    });

    it('rejects a page beyond the document (400, not enqueued)', async () => {
      const pdf = await createTestPdf(2);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/to-image')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('page', '10')
        .expect(400);
    });

    it('rejects an invalid page format', async () => {
      const pdf = await createTestPdf(2);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/to-image')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('page', 'abc')
        .expect(400);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/to-image')
        .attach('file', Buffer.from('isto não é um PDF'), { filename: 'fake.pdf', contentType: 'application/pdf' })
        .expect(400);
    });

    it('returns 404 for an unknown jobId (status and result)', async () => {
      await request(app.getHttpServer()).get('/api/v1/pdf/to-image/nao-existe').expect(404);
      await request(app.getHttpServer()).get('/api/v1/pdf/to-image/nao-existe/result').expect(404);
    });
  });

  describe('compress (fila BullMQ, ADR-020 — precisa de um Redis real em REDIS_URL)', () => {
    it('enfileira (202 + jobId) e o job termina completo com um PDF válido', async () => {
      const pdf = await createTestPdf(1);

      const enqueueResponse = await request(app.getHttpServer())
        .post('/api/v1/pdf/compress')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .expect(202);

      const { jobId } = enqueueResponse.body as { jobId: string };
      const status = await pollUntilTerminal(app, `/api/v1/pdf/compress/${jobId}`);
      expect(status.status).toBe('completed');

      const result = await request(app.getHttpServer())
        .get(`/api/v1/pdf/compress/${jobId}/result`)
        .expect(200)
        .expect('Content-Type', 'application/pdf');

      const compressed = await PDFDocument.load(result.body as Buffer);
      if (compressed.getPageCount() !== 1) {
        throw new Error(`expected 1 page, got ${compressed.getPageCount()}`);
      }
    });

    it('accepts a "quality" preset', async () => {
      const pdf = await createTestPdf(1);

      const enqueueResponse = await request(app.getHttpServer())
        .post('/api/v1/pdf/compress')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('quality', 'screen')
        .expect(202);

      const { jobId } = enqueueResponse.body as { jobId: string };
      const status = await pollUntilTerminal(app, `/api/v1/pdf/compress/${jobId}`);
      expect(status.status).toBe('completed');
    });

    it('rejects an invalid "quality" value', async () => {
      const pdf = await createTestPdf(1);

      return request(app.getHttpServer())
        .post('/api/v1/pdf/compress')
        .attach('file', pdf, { filename: 'doc.pdf', contentType: 'application/pdf' })
        .field('quality', 'ultra-hd')
        .expect(400);
    });

    it('rejects a corrupted PDF before ever enqueueing (Ghostscript alone would not catch this — see ADR-011)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/compress')
        .attach('file', Buffer.from('%PDF-1.4\nisto não é um PDF de verdade'), {
          filename: 'corrupt.pdf',
          contentType: 'application/pdf',
        })
        .expect(500);
    });

    it('rejects a spoofed file', () => {
      return request(app.getHttpServer())
        .post('/api/v1/pdf/compress')
        .attach('file', Buffer.from('isto não é um PDF'), { filename: 'fake.pdf', contentType: 'application/pdf' })
        .expect(400);
    });

    it('returns 404 for an unknown jobId (status and result)', async () => {
      await request(app.getHttpServer()).get('/api/v1/pdf/compress/nao-existe').expect(404);
      await request(app.getHttpServer()).get('/api/v1/pdf/compress/nao-existe/result').expect(404);
    });
  });
});

/** Baixa o PDF de um job concluído e devolve o documento carregado. */
async function downloadJobPdf(app: INestApplication<App>, resultUrl: string): Promise<PDFDocument> {
  const result = await request(app.getHttpServer())
    .get(resultUrl)
    .buffer(true)
    .parse((res, callback) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => callback(null, Buffer.concat(chunks)));
    })
    .expect(200)
    .expect('Content-Type', 'application/pdf');
  return PDFDocument.load(result.body as Buffer);
}

// Word/ODF → PDF (ADR-085). A validação roda sempre; a conversão real só
// quando há um Gotenberg configurado (GOTENBERG_URL/USERNAME/PASSWORD) — o
// CI não tem esse serviço.
describe('PDF from-word (e2e)', () => {
  let app: INestApplication<App>;
  const fixture = (name: string) => readFileSync(path.join(testDir, 'fixtures', name));
  const hasGotenberg = !!(process.env.GOTENBERG_URL && process.env.GOTENBERG_USERNAME && process.env.GOTENBERG_PASSWORD);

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

  it.each([
    ['sample-spreadsheet.xlsx', 'planilha.docx'],
    ['sample-spreadsheet.xls', 'planilha.doc'],
  ])('rejects a real spreadsheet (%s) even when renamed to %s', async (file, fakeName) => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/from-word')
      .attach('file', fixture(file), { filename: fakeName })
      .expect(400);
    expect((response.body as { message: string }).message).toMatch(/não reconhecido como documento do Word/);
  });

  it('explains a password-protected .docx instead of "not recognized"', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/from-word')
      .attach('file', fixture('sample-document-protected.docx'), { filename: 'contrato.docx' })
      .expect(400);
    expect((response.body as { message: string }).message).toMatch(/protegido por senha/);
  });

  it('rejects a PDF renamed to .docx', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/pdf/from-word')
      .attach('file', await createTestPdf(1), { filename: 'disfarce.docx' })
      .expect(400);
  });

  it('rejects a request without a file', async () => {
    await request(app.getHttpServer()).post('/api/v1/pdf/from-word').expect(400);
  });

  it('answers 503 right away (no job) when the converter is not configured', async () => {
    vi.stubEnv('GOTENBERG_URL', '');
    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/from-word')
      .attach('file', fixture('sample-document.docx'), { filename: 'a.docx' })
      .expect(503);
    expect((response.body as { message: string }).message).toMatch(/indisponível/);
  });

  it('rejects a real presentation sent to the Word tool', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/pdf/from-word')
      .attach('file', fixture('sample-presentation.pptx'), { filename: 'slides.docx' })
      .expect(400);
    expect((response.body as { message: string }).message).toMatch(/não reconhecido como documento do Word/);
  });

  it('returns 404 for an unknown job', async () => {
    await request(app.getHttpServer()).get('/api/v1/pdf/from-word/nao-existe').expect(404);
    await request(app.getHttpServer()).get('/api/v1/pdf/from-word/nao-existe/result').expect(404);
  });

  describe.runIf(hasGotenberg)('real conversion via Gotenberg (needs GOTENBERG_* and REDIS_URL)', () => {
    it.each(['sample-document.docx', 'sample-document.odt', 'sample-document.doc', 'sample-document-image.docx'])(
      'converts %s into a 2-page PDF',
      async (file) => {
        const enqueue = await request(app.getHttpServer())
          .post('/api/v1/pdf/from-word')
          .attach('file', fixture(file), { filename: file })
          .expect(202);
        const { jobId } = enqueue.body as { jobId: string };

        const status = await pollUntilTerminal(app, `/api/v1/pdf/from-word/${jobId}`, 60_000);
        expect(status.status).toBe('completed');

        const result = await request(app.getHttpServer())
          .get(`/api/v1/pdf/from-word/${jobId}/result`)
          .buffer(true)
          .parse((res, callback) => {
            const chunks: Buffer[] = [];
            res.on('data', (chunk: Buffer) => chunks.push(chunk));
            res.on('end', () => callback(null, Buffer.concat(chunks)));
          })
          .expect(200)
          .expect('Content-Type', 'application/pdf');
        const pdf = await PDFDocument.load(result.body as Buffer);
        expect(pdf.getPageCount()).toBe(2);
      },
      70_000,
    );

    it('explains a damaged (truncated) .docx instead of blaming the converter', async () => {
      // Os primeiros 1500 bytes ainda contêm o nome "word/document.xml" (passa
      // na validação), mas o LibreOffice não consegue abrir o resto.
      const truncated = fixture('sample-document.docx').subarray(0, 1500);
      const enqueue = await request(app.getHttpServer())
        .post('/api/v1/pdf/from-word')
        .attach('file', truncated, { filename: 'cortado.docx' })
        .expect(202);
      const status = await pollUntilTerminal(app, `/api/v1/pdf/from-word/${(enqueue.body as { jobId: string }).jobId}`, 60_000);
      expect(status.status).toBe('failed');
      expect(JSON.stringify(status)).toMatch(/pode estar danificado/);
    }, 70_000);
  });
});

// Planilha e apresentação → PDF (ADR-086): mesmas peças do Word → PDF, cada
// rota aceitando só a sua família.
describe.each([
  {
    route: 'from-spreadsheet',
    files: ['sample-spreadsheet.xlsx', 'sample-spreadsheet.xls', 'sample-spreadsheet.ods'],
    wrongFamily: ['sample-document.docx', 'sample-presentation.ppt'],
    protectedFile: 'sample-spreadsheet-protected.xlsx',
    notRecognized: /não reconhecido como planilha do Excel/,
  },
  {
    route: 'from-presentation',
    files: ['sample-presentation.pptx', 'sample-presentation.ppt', 'sample-presentation.odp'],
    wrongFamily: ['sample-document.doc', 'sample-spreadsheet.xlsx'],
    protectedFile: null,
    notRecognized: /não reconhecido como apresentação do PowerPoint/,
  },
])('PDF $route (e2e)', ({ route, files, wrongFamily, protectedFile, notRecognized }) => {
  let app: INestApplication<App>;
  const fixture = (name: string) => readFileSync(path.join(testDir, 'fixtures', name));
  const hasGotenberg = !!(process.env.GOTENBERG_URL && process.env.GOTENBERG_USERNAME && process.env.GOTENBERG_PASSWORD);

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

  it.each(wrongFamily)('rejects a real file of another family (%s), whatever its name', async (file) => {
    const response = await request(app.getHttpServer())
      .post(`/api/v1/pdf/${route}`)
      .attach('file', fixture(file), { filename: route === 'from-spreadsheet' ? 'disfarce.xlsx' : 'disfarce.pptx' })
      .expect(400);
    expect((response.body as { message: string }).message).toMatch(notRecognized);
  });

  it.runIf(protectedFile !== null)('explains a password-protected file instead of "not recognized"', async () => {
    const response = await request(app.getHttpServer())
      .post(`/api/v1/pdf/${route}`)
      .attach('file', fixture(protectedFile!), { filename: 'contas.xlsx' })
      .expect(400);
    expect((response.body as { message: string }).message).toMatch(/protegida por senha/);
  });

  it('rejects a PDF and a request without a file', async () => {
    await request(app.getHttpServer()).post(`/api/v1/pdf/${route}`).attach('file', await createTestPdf(1), { filename: 'x.xlsx' }).expect(400);
    await request(app.getHttpServer()).post(`/api/v1/pdf/${route}`).expect(400);
  });

  it('answers 503 right away (no job) when the converter is not configured', async () => {
    vi.stubEnv('GOTENBERG_URL', '');
    await request(app.getHttpServer()).post(`/api/v1/pdf/${route}`).attach('file', fixture(files[0]), { filename: files[0] }).expect(503);
  });

  it('returns 404 for an unknown job', async () => {
    await request(app.getHttpServer()).get(`/api/v1/pdf/${route}/nao-existe`).expect(404);
    await request(app.getHttpServer()).get(`/api/v1/pdf/${route}/nao-existe/result`).expect(404);
  });

  it.runIf(route === 'from-spreadsheet')('accepts landscape only as "true"/"false"', async () => {
    await request(app.getHttpServer())
      .post(`/api/v1/pdf/${route}`)
      .field('landscape', 'sim')
      .attach('file', fixture(files[0]), { filename: files[0] })
      .expect(400);
  });

  describe.runIf(hasGotenberg)('real conversion via Gotenberg (needs GOTENBERG_* and REDIS_URL)', () => {
    it.each(files)(
      'converts %s into a PDF',
      async (file) => {
        const enqueue = await request(app.getHttpServer()).post(`/api/v1/pdf/${route}`).attach('file', fixture(file), { filename: file }).expect(202);
        const { jobId } = enqueue.body as { jobId: string };
        const status = await pollUntilTerminal(app, `/api/v1/pdf/${route}/${jobId}`, 60_000);
        expect(status.status).toBe('completed');
        const pdf = await downloadJobPdf(app, `/api/v1/pdf/${route}/${jobId}/result`);
        if (route === 'from-presentation') {
          expect(pdf.getPageCount()).toBe(3); // um slide por página
          const { width, height } = pdf.getPage(0).getSize();
          expect(width / height).toBeCloseTo(16 / 9, 1);
        } else {
          expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1);
        }
      },
      70_000,
    );

    it.runIf(route === 'from-spreadsheet')(
      'lays the pages down when landscape is "true"',
      async () => {
        const enqueue = await request(app.getHttpServer())
          .post(`/api/v1/pdf/${route}`)
          .field('landscape', 'true')
          .attach('file', fixture('sample-spreadsheet.ods'), { filename: 'planilha.ods' })
          .expect(202);
        const { jobId } = enqueue.body as { jobId: string };
        expect((await pollUntilTerminal(app, `/api/v1/pdf/${route}/${jobId}`, 60_000)).status).toBe('completed');
        const pdf = await downloadJobPdf(app, `/api/v1/pdf/${route}/${jobId}/result`);
        const { width, height } = pdf.getPage(0).getSize();
        expect(width).toBeGreaterThan(height);
      },
      70_000,
    );
  });
});
