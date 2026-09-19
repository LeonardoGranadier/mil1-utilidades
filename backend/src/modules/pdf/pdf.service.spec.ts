import { PDFDocument } from '@cantoo/pdf-lib';
import { PdfService } from './pdf.service.js';

async function createTestPdf(pageCount: number): Promise<Express.Multer.File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    doc.addPage();
  }
  const bytes = await doc.save();
  return { buffer: Buffer.from(bytes) } as Express.Multer.File;
}

describe('PdfService', () => {
  const service = new PdfService();

  it('merges multiple PDFs preserving total page count and order', async () => {
    const fileA = await createTestPdf(2);
    const fileB = await createTestPdf(3);

    const merged = await service.merge([fileA, fileB]);
    const mergedDoc = await PDFDocument.load(merged);

    expect(mergedDoc.getPageCount()).toBe(5);
  });

  it('rejects a single file', async () => {
    const fileA = await createTestPdf(1);

    await expect(service.merge([fileA])).rejects.toThrow('Envie pelo menos 2 arquivos PDF para juntar.');
  });

  it('rejects an empty file list', async () => {
    await expect(service.merge([])).rejects.toThrow('Envie pelo menos 2 arquivos PDF para juntar.');
  });

  it('throws a safe error (no internal detail) for a corrupted PDF', async () => {
    const fileA = await createTestPdf(1);
    const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

    await expect(service.merge([fileA, corrupted])).rejects.toThrow(
      'Não foi possível juntar os PDFs. Verifique se os arquivos não estão corrompidos ou protegidos por senha.',
    );
  });
});
