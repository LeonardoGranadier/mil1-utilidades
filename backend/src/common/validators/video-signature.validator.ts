import { FileValidator } from '@nestjs/common';
import { detectVideoType } from './detect-video-type.js';

/**
 * Valida o conteúdo real do arquivo (assinatura MP4/WebM), não a extensão
 * nem o mimetype declarado pelo cliente (SKILL.md §68).
 */
export class VideoSignatureValidator extends FileValidator<Record<string, never>, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    return !!file?.buffer && detectVideoType(file.buffer) !== null;
  }

  buildErrorMessage(): string {
    return 'Arquivo não reconhecido como um vídeo válido (MP4 ou WebM).';
  }
}
