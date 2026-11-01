import { FileValidator } from '@nestjs/common';
import { type DocumentFamily, detectDocumentType, familyOf, isPasswordProtectedOfficeFile } from './detect-document-type.js';

interface FamilyMessages {
  notRecognized: string;
  passwordProtected: string;
}

const MESSAGES: Record<DocumentFamily, FamilyMessages> = {
  text: {
    notRecognized: 'Arquivo não reconhecido como documento do Word (.docx ou .doc) ou OpenDocument (.odt).',
    passwordProtected:
      'Este documento está protegido por senha. Remova a senha no Word (Arquivo > Informações > Proteger documento) e envie de novo.',
  },
  spreadsheet: {
    notRecognized: 'Arquivo não reconhecido como planilha do Excel (.xlsx ou .xls) ou OpenDocument (.ods).',
    passwordProtected:
      'Esta planilha está protegida por senha. Remova a senha no Excel (Arquivo > Informações > Proteger pasta de trabalho) e envie de novo.',
  },
  presentation: {
    notRecognized: 'Arquivo não reconhecido como apresentação do PowerPoint (.pptx ou .ppt) ou OpenDocument (.odp).',
    passwordProtected:
      'Esta apresentação está protegida por senha. Remova a senha no PowerPoint (Arquivo > Informações > Proteger apresentação) e envie de novo.',
  },
};

/**
 * Aceita só arquivos da família pedida, reconhecidos pelo conteúdo real
 * (ADR-085/086) — mesmo padrão do `PdfSignatureValidator`. Cada ferramenta
 * aceita só a sua família: uma planilha enviada ao Word → PDF é recusada
 * com a mensagem do Word, não convertida.
 */
export class DocumentSignatureValidator extends FileValidator<{ family: DocumentFamily }, Express.Multer.File> {
  isValid(file?: Express.Multer.File): boolean {
    if (!file?.buffer) return false;
    const type = detectDocumentType(file.buffer);
    return type !== null && familyOf(type) === this.validationOptions.family;
  }

  buildErrorMessage(file?: Express.Multer.File): string {
    const messages = MESSAGES[this.validationOptions.family];
    if (file?.buffer && isPasswordProtectedOfficeFile(file.buffer)) return messages.passwordProtected;
    return messages.notRecognized;
  }
}
