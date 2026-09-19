import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { PDFDocument } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import { detectImageType } from '../../common/validators/detect-image-type.js';
import { compressPdf, type PdfCompressionQuality } from './compress-pdf.js';
import { parseGroupSelections } from './parse-group-selection.js';
import { parsePageSelection } from './parse-page-selection.js';
import { renderPdfPageToPng } from './render-pdf-page.js';

// Pontos PDF (1/72"), tamanho A4. A imagem é escalada (preservando proporção,
// sem ampliar) para caber dentro da margem e fica centralizada na página.
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const PAGE_MARGIN = 20;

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

  async split(file: Express.Multer.File, groupsSpec: string): Promise<Buffer> {
    // Mesmo motivo do selectPages: load() e getPageCount() no mesmo
    // try/catch, senão um PDF corrompido pode vazar erro interno do pdf-lib.
    let sourceDoc: PDFDocument;
    let totalPages: number;
    try {
      sourceDoc = await PDFDocument.load(file.buffer);
      totalPages = sourceDoc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para separação', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    let groups: number[][];
    try {
      groups = parseGroupSelections(groupsSpec, totalPages);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : 'Seleção de grupos inválida.');
    }

    try {
      const zip = new JSZip();
      for (const [index, pageIndices] of groups.entries()) {
        const outputDoc = await PDFDocument.create();
        const pages = await outputDoc.copyPages(sourceDoc, pageIndices);
        for (const page of pages) {
          outputDoc.addPage(page);
        }
        zip.file(`parte-${index + 1}.pdf`, await outputDoc.save());
      }

      return await zip.generateAsync({ type: 'nodebuffer' });
    } catch (error) {
      this.logger.error('Falha ao separar PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível separar o PDF.');
    }
  }

  async fromImage(file: Express.Multer.File): Promise<Buffer> {
    const detectedType = detectImageType(file.buffer);

    // O ImageSignatureValidator do pipe já garantiu jpeg ou png; esta
    // checagem é só para o TypeScript saber qual embed* chamar a seguir.
    if (detectedType !== 'image/jpeg' && detectedType !== 'image/png') {
      throw new BadRequestException('Apenas imagens JPEG ou PNG podem ser convertidas em PDF.');
    }

    try {
      const doc = await PDFDocument.create();
      const image = detectedType === 'image/png' ? await doc.embedPng(file.buffer) : await doc.embedJpg(file.buffer);

      const maxWidth = A4_WIDTH - PAGE_MARGIN * 2;
      const maxHeight = A4_HEIGHT - PAGE_MARGIN * 2;
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
      const width = image.width * scale;
      const height = image.height * scale;

      const page = doc.addPage([A4_WIDTH, A4_HEIGHT]);
      page.drawImage(image, {
        x: (A4_WIDTH - width) / 2,
        y: (A4_HEIGHT - height) / 2,
        width,
        height,
      });

      const bytes = await doc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao converter imagem em PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível converter a imagem em PDF.');
    }
  }

  async toImage(file: Express.Multer.File, pageSpec?: string): Promise<Buffer> {
    // DTO já garante, via @Matches, que pageSpec (quando presente) é um
    // inteiro positivo em formato de string — Number() aqui é seguro.
    const page = pageSpec ? Number(pageSpec) : 1;

    // Carrega e valida a página ANTES de chamar o pdftoppm: página fora do
    // intervalo é erro do usuário (400), não do servidor (500) — pdftoppm
    // sozinho não distingue isso na resposta, então validamos aqui.
    let totalPages: number;
    try {
      const sourceDoc = await PDFDocument.load(file.buffer);
      totalPages = sourceDoc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para conversão em imagem', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    if (page > totalPages) {
      throw new BadRequestException(`Página ${page} não existe neste PDF (ele tem ${totalPages} página${totalPages === 1 ? '' : 's'}).`);
    }

    try {
      return await renderPdfPageToPng(file.buffer, page);
    } catch (error) {
      // Detalhe técnico do pdftoppm (ex.: timeout) só no log interno.
      this.logger.error('Falha ao converter PDF em imagem', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível converter esta página em imagem.');
    }
  }

  async compress(file: Express.Multer.File, quality: PdfCompressionQuality = 'ebook'): Promise<Buffer> {
    // Diferente do Tesseract/pdftoppm, o Ghostscript NÃO falha com um PDF
    // corrompido: ele sai com código 0 e produz um PDF em branco contendo a
    // mensagem de erro dentro do próprio conteúdo (confirmado testando
    // manualmente). Validamos a estrutura com pdf-lib antes de chamar o gs.
    //
    // PDFDocument.load() sozinho NÃO valida a estrutura — a checagem real
    // (xref/trailer/catálogo de páginas) só roda de forma preguiçosa quando
    // se acessa .getPageCount()/.getPages(). Chamar só load() e descartar o
    // resultado deixa PDFs corrompidos passarem batido (confirmado testando:
    // load() "sucedia" e o erro real só aparecia depois, dentro do gs).
    try {
      const doc = await PDFDocument.load(file.buffer);
      doc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para compressão', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    try {
      return await compressPdf(file.buffer, quality);
    } catch (error) {
      // Detalhe técnico do gs só no log interno.
      this.logger.error('Falha ao comprimir PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível comprimir o PDF.');
    }
  }
}
