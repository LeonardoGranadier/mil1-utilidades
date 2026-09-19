import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { PDFDocument } from '@cantoo/pdf-lib';

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);

  async merge(files: Express.Multer.File[]): Promise<Buffer> {
    if (files.length < 2) {
      throw new BadRequestException('Envie pelo menos 2 arquivos PDF para juntar.');
    }

    try {
      const mergedDoc = await PDFDocument.create();

      for (const file of files) {
        const sourceDoc = await PDFDocument.load(file.buffer);
        const pages = await mergedDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
        for (const page of pages) {
          mergedDoc.addPage(page);
        }
      }

      const bytes = await mergedDoc.save();
      return Buffer.from(bytes);
    } catch (error) {
      // Detalhe técnico (ex.: PDF corrompido/criptografado) só no log interno.
      this.logger.error('Falha ao juntar PDFs', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível juntar os PDFs. Verifique se os arquivos não estão corrompidos ou protegidos por senha.',
      );
    }
  }
}
