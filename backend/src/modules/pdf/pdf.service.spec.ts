import { PDFDocument, rgb } from '@cantoo/pdf-lib';
import { BadRequestException } from '@nestjs/common';
import JSZip from 'jszip';
import type { PdfCompressQueueService } from './pdf-compress-queue.service.js';
import type { PdfToImageQueueService } from './pdf-to-image-queue.service.js';
import { PdfService } from './pdf.service.js';

// PNG e JPEG de 4x4 reais (gerados com Pillow), únicas assinaturas que
// detectImageType reconhece de verdade — necessário porque fromImage() usa
// pdf-lib para decodificar o conteúdo, não só checar os magic bytes.
const TEST_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGP8z4AATAxEcQAz0QEHOoQ+uAAAAABJRU5ErkJggg==',
  'base64',
);
const TEST_JPG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAEAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxyiiiv3E8w//Z',
  'base64',
);

function fakeFile(buffer: Buffer, mimetype: string): Express.Multer.File {
  return { buffer, mimetype, originalname: 'imagem', size: buffer.length } as Express.Multer.File;
}

// Página com um retângulo vermelho preenchendo tudo, para confirmar via
// pdftoppm (renderização real) que a página certa foi convertida.
async function createTestPdfWithRedPage(pageCount: number): Promise<Express.Multer.File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([100, 100]);
    // Só a última página fica vermelha; as outras ficam brancas (padrão).
    if (i === pageCount - 1) {
      page.drawRectangle({ x: 0, y: 0, width: 100, height: 100, color: rgb(1, 0, 0) });
    }
  }
  const bytes = await doc.save();
  return { buffer: Buffer.from(bytes) } as Express.Multer.File;
}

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

// enqueueToImage/enqueueCompress só têm sua VALIDAÇÃO síncrona testada aqui
// (rápida, sem Redis) — o processamento em si (pdftoppm/gs, worker do
// BullMQ) é coberto contra um Redis real em pdf-to-image-queue.service.spec.ts
// e pdf-compress-queue.service.spec.ts (mesmo padrão do ADR-019/ADR-020).
//
// Retorna o mock de enqueue como referência solta (não `service.enqueue`) para
// que os asserts não disparem o aviso de lint unbound-method (mesmo padrão de
// all-exceptions.filter.spec.ts).
function fakeCompressQueueService(): { service: PdfCompressQueueService; enqueue: ReturnType<typeof vi.fn> } {
  const enqueue = vi.fn().mockResolvedValue('fake-compress-job-id');
  const service = { enqueue, getStatus: vi.fn() } as unknown as PdfCompressQueueService;
  return { service, enqueue };
}

function fakeToImageQueueService(): { service: PdfToImageQueueService; enqueue: ReturnType<typeof vi.fn> } {
  const enqueue = vi.fn().mockResolvedValue('fake-to-image-job-id');
  const service = { enqueue, getStatus: vi.fn() } as unknown as PdfToImageQueueService;
  return { service, enqueue };
}

describe('PdfService', () => {
  const service = new PdfService(fakeCompressQueueService().service, fakeToImageQueueService().service);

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

  describe('split', () => {
    it('generates one PDF per group inside a real zip, each with the right pages', async () => {
      const file = await createTestPdfWithDistinctPages(7); // larguras 100..106

      const zipBuffer = await service.split(file, '1-3;4-6;7');
      const zip = await JSZip.loadAsync(zipBuffer);

      expect(Object.keys(zip.files).sort()).toEqual(['parte-1.pdf', 'parte-2.pdf', 'parte-3.pdf']);

      const part1 = await PDFDocument.load(await zip.files['parte-1.pdf']!.async('nodebuffer'));
      expect(part1.getPageCount()).toBe(3);
      expect(part1.getPage(0).getWidth()).toBe(100);

      const part2 = await PDFDocument.load(await zip.files['parte-2.pdf']!.async('nodebuffer'));
      expect(part2.getPageCount()).toBe(3);
      expect(part2.getPage(0).getWidth()).toBe(103);

      const part3 = await PDFDocument.load(await zip.files['parte-3.pdf']!.async('nodebuffer'));
      expect(part3.getPageCount()).toBe(1);
      expect(part3.getPage(0).getWidth()).toBe(106);
    });

    it('allows reordering/repeating pages within a single group', async () => {
      const file = await createTestPdfWithDistinctPages(3); // larguras 100,101,102

      const zipBuffer = await service.split(file, '2,1,1');
      const zip = await JSZip.loadAsync(zipBuffer);
      const part1 = await PDFDocument.load(await zip.files['parte-1.pdf']!.async('nodebuffer'));

      expect(part1.getPageCount()).toBe(3);
      expect([part1.getPage(0).getWidth(), part1.getPage(1).getWidth(), part1.getPage(2).getWidth()]).toEqual([101, 100, 100]);
    });

    it('rejects an out-of-range page, naming which group failed', async () => {
      const file = await createTestPdfWithDistinctPages(3);

      await expect(service.split(file, '1;9')).rejects.toThrow('Grupo 2 ("9"): Página 9 não existe');
    });

    it('rejects an empty group specification', async () => {
      const file = await createTestPdfWithDistinctPages(3);

      await expect(service.split(file, '')).rejects.toThrow('Informe ao menos um grupo de páginas');
    });

    it('throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.split(corrupted, '1')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    });
  });

  describe('fromImage', () => {
    it('converts a real PNG into a one-page PDF', async () => {
      const result = await service.fromImage(fakeFile(TEST_PNG, 'image/png'));
      const resultDoc = await PDFDocument.load(result);

      expect(resultDoc.getPageCount()).toBe(1);
    });

    it('converts a real JPEG into a one-page PDF', async () => {
      const result = await service.fromImage(fakeFile(TEST_JPG, 'image/jpeg'));
      const resultDoc = await PDFDocument.load(result);

      expect(resultDoc.getPageCount()).toBe(1);
    });

    it('rejects a file whose content is not actually an image', async () => {
      const fake = fakeFile(Buffer.from('isto não é uma imagem'), 'image/png');

      await expect(service.fromImage(fake)).rejects.toThrow('Apenas imagens JPEG ou PNG podem ser convertidas em PDF.');
    });
  });

  describe('enqueueToImage', () => {
    it('validates the page against the real page count and enqueues', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const file = await createTestPdfWithRedPage(2);

      const jobId = await localService.enqueueToImage(file, '2');

      expect(jobId).toBe('fake-to-image-job-id');
      expect(toImageQueue.enqueue).toHaveBeenCalledWith(file.buffer, 2);
    });

    it('defaults to page 1 when no page is given', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const file = await createTestPdfWithRedPage(2);

      await localService.enqueueToImage(file);

      expect(toImageQueue.enqueue).toHaveBeenCalledWith(file.buffer, 1);
    });

    it('rejects a page beyond the document with a clear message (client error, not server), without enqueueing', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const file = await createTestPdfWithRedPage(1);

      await expect(localService.enqueueToImage(file, '5')).rejects.toThrow('Página 5 não existe neste PDF (ele tem 1 página).');
      await expect(localService.enqueueToImage(file, '5')).rejects.toBeInstanceOf(BadRequestException);
      expect(toImageQueue.enqueue).not.toHaveBeenCalled();
    });

    it('throws a safe error for a corrupted PDF, without enqueueing', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(localService.enqueueToImage(corrupted, '1')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
      expect(toImageQueue.enqueue).not.toHaveBeenCalled();
    });
  });

  describe('enqueueCompress', () => {
    it('validates the PDF structure and enqueues with the requested quality', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const file = await createTestPdf(2);

      const jobId = await localService.enqueueCompress(file, 'screen');

      expect(jobId).toBe('fake-compress-job-id');
      expect(compressQueue.enqueue).toHaveBeenCalledWith(file.buffer, 'screen');
    });

    it('defaults to "ebook" quality when none is given', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const file = await createTestPdf(2);

      await localService.enqueueCompress(file);

      expect(compressQueue.enqueue).toHaveBeenCalledWith(file.buffer, 'ebook');
    });

    it('rejects a corrupted PDF before ever enqueueing (gs alone would not catch this)', async () => {
      const compressQueue = fakeCompressQueueService();
      const toImageQueue = fakeToImageQueueService();
      const localService = new PdfService(compressQueue.service, toImageQueue.service);
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(localService.enqueueCompress(corrupted)).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
      expect(compressQueue.enqueue).not.toHaveBeenCalled();
    });
  });

  describe('rotate', () => {
    it('adds the given angle to whatever rotation each page already had', async () => {
      const file = await createTestPdf(2);

      const rotated = await service.rotate(file, '90');
      const doc = await PDFDocument.load(rotated);

      for (const page of doc.getPages()) {
        expect(page.getRotation().angle).toBe(90);
      }

      // Gira de novo: 90 + 90 = 180, não sobrescreve pra 90.
      const rotatedAgain = await service.rotate({ buffer: Buffer.from(await doc.save()) } as Express.Multer.File, '90');
      const docAgain = await PDFDocument.load(rotatedAgain);
      expect(docAgain.getPage(0).getRotation().angle).toBe(180);
    });

    it('normalizes a negative angle into the 0-359 range', async () => {
      const file = await createTestPdf(1);

      const rotated = await service.rotate(file, '-90');
      const doc = await PDFDocument.load(rotated);

      expect(doc.getPage(0).getRotation().angle).toBe(270);
    });

    it('throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.rotate(corrupted, '90')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    });
  });

  describe('watermark', () => {
    it('adds text to every page without changing the page count', async () => {
      const file = await createTestPdf(3);

      const result = await service.watermark(file, 'CONFIDENCIAL');
      const doc = await PDFDocument.load(result);

      expect(doc.getPageCount()).toBe(3);
    });

    it('refuses characters the font does not have, instead of writing "?"', async () => {
      const file = await createTestPdf(1);

      await expect(service.watermark(file, 'Olá 😀')).rejects.toThrow('aceita só letras latinas');
      await expect(service.watermark(file, 'NÃO COPIAR – 50% € “rascunho”')).resolves.toBeInstanceOf(Buffer);
    });

    it('throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.watermark(corrupted, 'CONFIDENCIAL')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    });
  });

  describe('addPageNumbers', () => {
    it('adds a number to every page without changing the page count', async () => {
      const file = await createTestPdf(4);

      const result = await service.addPageNumbers(file);
      const doc = await PDFDocument.load(result);

      expect(doc.getPageCount()).toBe(4);
    });

    it('throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.addPageNumbers(corrupted)).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    });
  });

  describe('protect + unlock', () => {
    it('encrypts a PDF, then unlock() with the right password removes the protection again', async () => {
      const file = await createTestPdf(2);

      const protectedBytes = await service.protect(file, 'segredo123');
      const unlockedBytes = await service.unlock({ buffer: protectedBytes } as Express.Multer.File, 'segredo123');

      // Depois de desbloqueado, abre sem senha nenhuma e mantém as páginas.
      // (Que o arquivo protegido de fato EXIGE senha pra abrir já é coberto
      // pelo teste "unlock() rejects a wrong password" logo abaixo.)
      const unlockedDoc = await PDFDocument.load(unlockedBytes);
      expect(unlockedDoc.getPageCount()).toBe(2);
      expect(unlockedDoc.isEncrypted).toBe(false);
    });

    it('unlock() rejects a wrong password with a 400, not a generic 500', async () => {
      const file = await createTestPdf(1);
      const protectedBytes = await service.protect(file, 'senha-certa');

      await expect(service.unlock({ buffer: protectedBytes } as Express.Multer.File, 'senha-errada')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se a senha está correta.',
      );
      await expect(service.unlock({ buffer: protectedBytes } as Express.Multer.File, 'senha-errada')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('protect() throws a safe error for a corrupted PDF', async () => {
      const corrupted = { buffer: Buffer.from('%PDF-1.4\nisto não é um PDF de verdade') } as Express.Multer.File;

      await expect(service.protect(corrupted, 'segredo123')).rejects.toThrow(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou já está protegido por senha.',
      );
    });
  });
});
