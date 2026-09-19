import { FileValidator } from '@nestjs/common';
import { isPdfSignature } from './detect-pdf-signature.js';

/**
 * Valida o conteúdo real do arquivo (assinatura %PDF-), não a extensão nem o
 * mimetype declarado pelo cliente (SKILL.md §68).
 */
export class PdfSignatureValidator extends FileValidator<Record<string, never>, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    return !!file?.buffer && isPdfSignature(file.buffer);
  }

  buildErrorMessage(): string {
    return 'Arquivo não reconhecido como um PDF válido.';
  }
}
