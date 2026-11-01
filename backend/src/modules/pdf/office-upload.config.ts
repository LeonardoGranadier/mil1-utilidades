import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import type { DocumentFamily } from '../../common/validators/detect-document-type.js';
import { DocumentSignatureValidator } from '../../common/validators/document-signature.validator.js';
import { MAX_PDF_UPLOAD_BYTES } from './pdf-upload.config.js';

// Mesmo teto dos PDFs (20 MB) para documentos, planilhas e apresentações
// (ADR-085/086). Passa disso quase só com muitas imagens grandes — e o
// Gotenberg recusa acima de 25 MB (`--api-body-limit`) de qualquer forma.
export const MAX_OFFICE_UPLOAD_BYTES = MAX_PDF_UPLOAD_BYTES;

export const officeMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_OFFICE_UPLOAD_BYTES, files: 1 },
};

/** Valida tamanho e tipo real; cada rota aceita só a sua família. */
export function createOfficeParseFilePipe(family: DocumentFamily): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_OFFICE_UPLOAD_BYTES }), new DocumentSignatureValidator({ family })],
  });
}
