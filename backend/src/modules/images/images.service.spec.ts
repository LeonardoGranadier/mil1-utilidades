import { ImagesService } from './images.service.js';

function fakeFile(buffer: Buffer, originalname = 'foto.png'): Express.Multer.File {
  return {
    buffer,
    originalname,
    size: buffer.length,
    mimetype: 'image/png',
  } as Express.Multer.File;
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// OCR (extractText) saiu daqui: agora vive em ImagesOcrQueueService (ADR-020),
// coberto contra Redis + tesseract reais em images-ocr-queue.service.spec.ts.
describe('ImagesService', () => {
  it('describes an upload using the detected type, not the declared mimetype', () => {
    const service = new ImagesService();

    const info = service.describeUpload(fakeFile(PNG_SIGNATURE, 'minha-foto.png'));

    expect(info).toEqual({
      originalName: 'minha-foto.png',
      sizeBytes: PNG_SIGNATURE.length,
      detectedType: 'image/png',
    });
  });
});
