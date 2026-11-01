import { FileValidator } from '@nestjs/common';
import { detectDocumentType, isPasswordProtectedOfficeFile } from './detect-document-type.js';

/**
 * Aceita só .docx/.doc/.odt reconhecidos pelo conteúdo real (ADR-085) —
 * mesmo padrão do `PdfSignatureValidator`.
 */
export class DocumentSignatureValidator extends FileValidator<Record<string, never>, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    return !!file?.buffer && detectDocumentType(file.buffer) !== null;
  }

  buildErrorMessage(file?: Express.Multer.File): string {
    if (file?.buffer && isPasswordProtectedOfficeFile(file.buffer)) {
      return 'Este documento está protegido por senha. Remova a senha no Word (Arquivo > Informações > Proteger documento) e envie de novo.';
    }
    return 'Arquivo não reconhecido como documento do Word (.docx ou .doc) ou OpenDocument (.odt).';
  }
}
