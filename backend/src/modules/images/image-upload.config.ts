import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { ImageSignatureValidator } from '../../common/validators/image-signature.validator.js';

// Ponto de partida; ajustar com uso real medido (SKILL.md §95).
export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const imageMulterOptions: MulterOptions = {
  // memoryStorage: o arquivo nunca toca o disco. Nada para limpar depois,
  // nenhum caminho construído com nome vindo do usuário.
  storage: memoryStorage(),
  limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES, files: 1 },
};

export function createImageParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: MAX_IMAGE_UPLOAD_BYTES }),
      new ImageSignatureValidator({ allowed: ['image/jpeg', 'image/png', 'image/webp'] }),
    ],
  });
}

export function createHeicParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: MAX_IMAGE_UPLOAD_BYTES }),
      new ImageSignatureValidator({ allowed: ['image/heic'] }),
    ],
  });
}
