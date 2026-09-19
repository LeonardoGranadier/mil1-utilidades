import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { PdfSignatureValidator } from '../../common/validators/pdf-signature.validator.js';

// Ponto de partida; ajustar com uso real medido (SKILL.md §95).
export const MAX_PDF_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB por arquivo
export const MAX_MERGE_FILES = 10;

export const pdfMulterOptions: MulterOptions = {
  // memoryStorage: nada toca o disco, nada para limpar depois.
  storage: memoryStorage(),
  limits: { fileSize: MAX_PDF_UPLOAD_BYTES, files: MAX_MERGE_FILES },
};

export function createPdfParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_PDF_UPLOAD_BYTES }), new PdfSignatureValidator({})],
  });
}
