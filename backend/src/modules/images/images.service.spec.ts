import { ImagesService } from './images.service.js';
import type { OcrService } from './ocr/ocr.service.js';

function fakeFile(buffer: Buffer, originalname = 'foto.png'): Express.Multer.File {
  return {
    buffer,
    originalname,
    size: buffer.length,
    mimetype: 'image/png',
  } as Express.Multer.File;
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('ImagesService', () => {
  it('describes an upload using the detected type, not the declared mimetype', () => {
    const ocrService = { extractText: vi.fn() } as unknown as OcrService;
    const service = new ImagesService(ocrService);

    const info = service.describeUpload(fakeFile(PNG_SIGNATURE, 'minha-foto.png'));

    expect(info).toEqual({
      originalName: 'minha-foto.png',
      sizeBytes: PNG_SIGNATURE.length,
      detectedType: 'image/png',
    });
  });

  it('delegates OCR to OcrService and wraps the result', async () => {
    const extractText = vi.fn().mockResolvedValue('texto extraído');
    const ocrService = { extractText } as unknown as OcrService;
    const service = new ImagesService(ocrService);
    const file = fakeFile(PNG_SIGNATURE);

    const result = await service.extractText(file);

    expect(result).toEqual({ text: 'texto extraído' });
    expect(extractText).toHaveBeenCalledWith(file.buffer);
  });
});
