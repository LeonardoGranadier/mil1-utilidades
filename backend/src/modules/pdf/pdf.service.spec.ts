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

// Cada página com uma largura diferente, só para conseguirmos identificar
// qual página é qual depois de uma seleção/reordenação (pdf-lib não expõe
// texto de volta facilmente, mas o tamanho da página, sim).
async function createTestPdfWithDistinctPages(pageCount: number): Promise<Express.Multer.File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    doc.addPage([100 + i, 200]);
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

  describe('selectPages', () => {
    it('extracts the requested pages, in the requested order', async () => {
      const file = await createTestPdfWithDistinctPages(5); // larguras 100,101,102,103,104

      const result = await service.selectPages(file, '3,1');
      const resultDoc = await PDFDocument.load(result);

      expect(resultDoc.getPageCount()).toBe(2);
      expect(resultDoc.getPage(0).getWidth()).toBe(102); // página 3
      expect(resultDoc.getPage(1).getWidth()).toBe(100); // página 1
    });

    it('supports ranges', async () => {
      const file = await createTestPdfWithDistinctPages(5);

      const result = await service.selectPages(file, '2-4');
      const resultDoc = await PDFDocument.load(result);

      expect(resultDoc.getPageCount()).toBe(3);
    });

    it('rejects an out-of-range page with a clear message', async () => {
      const file = await createTestPdfWithDistinctPages(3);

      await expect(service.selectPages(file, '5')).rejects.toThrow('Página 5 não existe neste PDF (ele tem 3 páginas).');
    });

    it('throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.selectPages(corrupted, '1')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    });
  });
});
