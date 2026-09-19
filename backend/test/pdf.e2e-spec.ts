import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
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
});
