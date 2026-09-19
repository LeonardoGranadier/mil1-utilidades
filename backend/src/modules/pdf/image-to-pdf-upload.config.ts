import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { ImageSignatureValidator } from '../../common/validators/image-signature.validator.js';

// Mesmo padrão de images/upload. Ponto de partida (SKILL.md §95).
export const MAX_IMAGE_TO_PDF_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const imageToPdfMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_IMAGE_TO_PDF_UPLOAD_BYTES, files: 1 },
};

export function createImageToPdfParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: MAX_IMAGE_TO_PDF_UPLOAD_BYTES }),
      // @cantoo/pdf-lib só sabe incorporar JPEG e PNG (embedJpg/embedPng) —
      // sem suporte a WebP, diferente do endpoint de OCR/upload de imagens.
      new ImageSignatureValidator({ allowed: ['image/jpeg', 'image/png'] }),
    ],
  });
}
