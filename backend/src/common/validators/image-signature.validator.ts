import { FileValidator } from '@nestjs/common';
import { detectImageType, type DetectedImageType } from './detect-image-type.js';

interface ImageSignatureValidatorOptions {
  allowed: DetectedImageType[];
}

/**
 * Valida o conteúdo real do arquivo (magic bytes), não a extensão nem o
 * mimetype declarado pelo cliente — ambos são metadados que o usuário
 * controla e podem mentir (SKILL.md §68).
 */
export class ImageSignatureValidator extends FileValidator<ImageSignatureValidatorOptions, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    if (!file?.buffer) {
      return false;
    }

    const detected = detectImageType(file.buffer);
    return detected !== null && this.validationOptions.allowed.includes(detected);
  }

  buildErrorMessage(): string {
    return `Arquivo não reconhecido como uma imagem válida (${this.validationOptions.allowed.join(', ')}).`;
  }
}
