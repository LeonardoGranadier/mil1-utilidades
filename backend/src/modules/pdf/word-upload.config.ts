import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { DocumentSignatureValidator } from '../../common/validators/document-signature.validator.js';
import { MAX_PDF_UPLOAD_BYTES } from './pdf-upload.config.js';

// Mesmo teto dos PDFs (20 MB). Documento do Word passa disso quase só com
// muitas imagens grandes — e o Gotenberg recusa acima de 25 MB
// (`--api-body-limit`) de qualquer forma.
export const MAX_WORD_UPLOAD_BYTES = MAX_PDF_UPLOAD_BYTES;

export const wordMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_WORD_UPLOAD_BYTES, files: 1 },
};

export function createWordParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_WORD_UPLOAD_BYTES }), new DocumentSignatureValidator({})],
  });
}
