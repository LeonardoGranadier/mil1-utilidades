import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { PDFDocument } from '@cantoo/pdf-lib';
import { parsePageSelection } from './parse-page-selection.js';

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

  async selectPages(file: Express.Multer.File, pagesSpec: string): Promise<Buffer> {
    // load() e getPageCount() ficam no MESMO try/catch: se o PDF estiver
    // corrompido, o erro real do pdf-lib pode só aparecer em getPageCount(),
    // não em load(). Isolado assim, o catch de baixo (que embrulha erros em
    // BadRequestException para o usuário) nunca vê um erro interno da
    // biblioteca — só os que parsePageSelection deliberadamente lança.
    let sourceDoc: PDFDocument;
    let totalPages: number;
    try {
      sourceDoc = await PDFDocument.load(file.buffer);
      totalPages = sourceDoc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para seleção de páginas', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    let pageIndices: number[];
    try {
      pageIndices = parsePageSelection(pagesSpec, totalPages);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : 'Seleção de páginas inválida.');
    }

    try {
      const outputDoc = await PDFDocument.create();
      const pages = await outputDoc.copyPages(sourceDoc, pageIndices);
      for (const page of pages) {
        outputDoc.addPage(page);
      }
      const bytes = await outputDoc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao gerar PDF com páginas selecionadas', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível gerar o PDF com as páginas selecionadas.');
    }
  }
}
