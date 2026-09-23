import { FileValidator } from '@nestjs/common';
import { detectMediaType } from './detect-media-type.js';

/** Valida que o arquivo é áudio OU vídeo (conteúdo real, não extensão nem
 * mimetype declarado — SKILL.md §68) — usado pelas ferramentas que operam
 * nos dois tipos de mídia (cortar, ajustar velocidade). */
export class MediaSignatureValidator extends FileValidator<Record<string, never>, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    return !!file?.buffer && detectMediaType(file.buffer) !== null;
  }

  buildErrorMessage(): string {
    return 'Arquivo não reconhecido como um áudio ou vídeo válido.';
  }
}
