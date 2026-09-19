import { FileValidator } from '@nestjs/common';
import { detectAudioType } from './detect-audio-type.js';

/**
 * Valida o conteúdo real do arquivo (assinatura MP3/WAV/OGG/FLAC), não a
 * extensão nem o mimetype declarado pelo cliente (SKILL.md §68).
 */
export class AudioSignatureValidator extends FileValidator<Record<string, never>, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    return !!file?.buffer && detectAudioType(file.buffer) !== null;
  }

  buildErrorMessage(): string {
    return 'Arquivo não reconhecido como um áudio válido (MP3, WAV, OGG ou FLAC).';
  }
}
