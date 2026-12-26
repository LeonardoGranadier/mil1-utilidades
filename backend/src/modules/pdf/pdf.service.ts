import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { degrees, PDFDocument, rgb, StandardFonts, type PDFPage } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import { detectImageType } from '../../common/validators/detect-image-type.js';
import type { PdfCompressionQuality } from './compress-pdf.js';
import { readJpegOrientation } from './jpeg-orientation.js';
import { parseGroupSelections } from './parse-group-selection.js';
import { parsePageSelection } from './parse-page-selection.js';
import { PdfCompressQueueService } from './pdf-compress-queue.service.js';
import { PdfToImageQueueService } from './pdf-to-image-queue.service.js';

// Pontos PDF (1/72"), tamanho A4. A imagem é escalada (preservando proporção,
// sem ampliar) para caber dentro da margem e fica centralizada na página.
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const PAGE_MARGIN = 20;

/** Área visível da página e quanto ela é girada ao ser mostrada (0, 90, 180
 * ou 270, sentido horário). O canto da área nem sempre é (0, 0). */
function visibleArea(page: PDFPage) {
  const { x, y, width, height } = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  return { x, y, width, height, rotation };
}

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);

  constructor(
    private readonly compressQueueService: PdfCompressQueueService,
    private readonly toImageQueueService: PdfToImageQueueService,
  ) {}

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
      // Giro anotado pelo celular na foto. As versões espelhadas (2, 4, 5 e
      // 7) quase não existem na prática e ficam como estão.
      const orientation = detectedType === 'image/jpeg' ? readJpegOrientation(file.buffer) : 1;
      const sideways = orientation === 6 || orientation === 8;
      const shownWidth = sideways ? image.height : image.width;
      const shownHeight = sideways ? image.width : image.height;

      const scale = Math.min(maxWidth / shownWidth, maxHeight / shownHeight, 1);
      const width = image.width * scale;
      const height = image.height * scale;
      const left = (A4_WIDTH - shownWidth * scale) / 2;
      const bottom = (A4_HEIGHT - shownHeight * scale) / 2;
      const right = left + shownWidth * scale;
      const top = bottom + shownHeight * scale;
      // `rotate` gira em torno de (x, y), no sentido anti-horário: o canto de
      // apoio muda conforme o giro.
      const placement =
        orientation === 6
          ? { x: left, y: top, rotate: degrees(-90) }
          : orientation === 8
            ? { x: right, y: bottom, rotate: degrees(90) }
            : orientation === 3
              ? { x: right, y: top, rotate: degrees(180) }
              : { x: left, y: bottom };

      const page = doc.addPage([A4_WIDTH, A4_HEIGHT]);
      page.drawImage(image, {
        ...placement,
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

  async rotate(file: Express.Multer.File, angleSpec: string): Promise<Buffer> {
    const angle = Number(angleSpec);

    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(file.buffer);
      doc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para girar páginas', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    try {
      // Soma ao giro que a página já tinha (em vez de sobrescrever) — um PDF
      // escaneado já pode ter páginas com rotação própria.
      for (const page of doc.getPages()) {
        const current = page.getRotation().angle;
        page.setRotation(degrees((((current + angle) % 360) + 360) % 360));
      }
      const bytes = await doc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao girar páginas do PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível girar as páginas do PDF.');
    }
  }

  async watermark(file: Express.Multer.File, text: string): Promise<Buffer> {
    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(file.buffer);
      doc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para marca d\'água', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    // A fonte padrão do PDF só tem o alfabeto latino; o resto virava "?".
    const supported = new Set(font.getCharacterSet());
    if ([...text].some((character) => !supported.has(character.codePointAt(0)!))) {
      throw new BadRequestException('A marca d\'água aceita só letras latinas, números e sinais comuns, sem emojis.');
    }

    try {
      // Largura do texto com fonte de tamanho 1.
      const unitWidth = font.widthOfTextAtSize(text, 1);

      for (const page of doc.getPages()) {
        const { x: left, y: bottom, width, height, rotation } = visibleArea(page);
        const smallerSide = Math.min(width, height);
        // Texto comprido diminui até caber na diagonal, em vez de ser cortado.
        const fontSize = Math.min(smallerSide / 9, (smallerSide * 0.95 * Math.SQRT2) / (unitWidth + 1));
        const textWidth = unitWidth * fontSize;
        // 45° como a página é vista, mesmo que ela seja mostrada girada.
        const angle = 45 + rotation;
        const angleRad = (angle * Math.PI) / 180;

        // drawText com `rotate` gira em torno do próprio ponto (x, y) — sem
        // compensar isso, o texto sairia deslocado do centro após girar.
        // Desloca o ponto de ancoragem "pra trás" na direção do ângulo pra
        // que o meio do texto (não o início) caia no centro da página.
        // `halfCapital` faz o mesmo na altura das letras.
        const halfCapital = fontSize * 0.35;
        const x = left + width / 2 - (textWidth / 2) * Math.cos(angleRad) + halfCapital * Math.sin(angleRad);
        const y = bottom + height / 2 - (textWidth / 2) * Math.sin(angleRad) - halfCapital * Math.cos(angleRad);

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.55, 0.55, 0.55),
          opacity: 0.35,
          rotate: degrees(angle),
        });
      }
      const bytes = await doc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao adicionar marca d\'água ao PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível adicionar a marca d\'água ao PDF.');
    }
  }

  async addPageNumbers(file: Express.Multer.File): Promise<Buffer> {
    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(file.buffer);
      doc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para numerar páginas', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.',
      );
    }

    try {
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const fontSize = 11;
      const margin = 24;

      doc.getPages().forEach((page, index) => {
        const { x, y, width, height, rotation } = visibleArea(page);
        const text = `${index + 1}`;
        const half = font.widthOfTextAtSize(text, fontSize) / 2;
        // Meio do rodapé como a página é vista: numa página mostrada girada,
        // o rodapé é outro lado da folha.
        const position =
          rotation === 90
            ? { x: x + width - margin, y: y + height / 2 - half }
            : rotation === 180
              ? { x: x + width / 2 + half, y: y + height - margin }
              : rotation === 270
                ? { x: x + margin, y: y + height / 2 + half }
                : { x: x + width / 2 - half, y: y + margin };
        page.drawText(text, {
          ...position,
          rotate: degrees(rotation),
          size: fontSize,
          font,
          color: rgb(0.35, 0.35, 0.35),
        });
      });

      const bytes = await doc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao numerar páginas do PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível numerar as páginas do PDF.');
    }
  }

  async protect(file: Express.Multer.File, password: string): Promise<Buffer> {
    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(file.buffer);
      doc.getPageCount();
    } catch (error) {
      this.logger.error('Falha ao abrir PDF para proteger', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou já está protegido por senha.',
      );
    }

    try {
      // Mesma senha para "owner" (acesso total) e "user" (abrir o arquivo) —
      // mantém a UI simples: um campo de senha só, não dois.
      doc.encrypt({ ownerPassword: password, userPassword: password });
      const bytes = await doc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao proteger PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível proteger o PDF com senha.');
    }
  }

  async unlock(file: Express.Multer.File, password: string): Promise<Buffer> {
    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(file.buffer, { password });
      doc.getPageCount();
    } catch (error) {
      // Diferente das outras operações: aqui SE ESPERA um PDF protegido, então
      // uma falha ao abrir é sinal mais forte de senha errada (erro do
      // usuário, 400) do que de arquivo corrompido (erro genérico, 500).
      this.logger.error('Falha ao abrir PDF protegido para desbloquear', error instanceof Error ? error.message : String(error));
      throw new BadRequestException('Não foi possível abrir o PDF. Verifique se a senha está correta.');
    }

    try {
      // Não basta dar doc.save() sem chamar encrypt() de novo: @cantoo/pdf-lib
      // deixa um objeto de trailer antigo (com /Encrypt) sobrando no arquivo
      // resalvo mesmo depois de carregar com a senha certa — confirmado
      // testando (o resultado ainda pedia senha ao recarregar). Copiar as
      // páginas para um PDFDocument novo (mesmo padrão de merge/selectPages)
      // evita esse resíduo por completo.
      const outputDoc = await PDFDocument.create();
      const pages = await outputDoc.copyPages(doc, doc.getPageIndices());
      for (const page of pages) {
        outputDoc.addPage(page);
      }
      const bytes = await outputDoc.save();
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.error('Falha ao desbloquear PDF', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível desbloquear o PDF.');
    }
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): a validação (síncrona, rápida)
  // continua aqui; só o pdftoppm em si roda no worker do BullMQ.
  async enqueueToImage(file: Express.Multer.File, pageSpec?: string): Promise<string> {
    // DTO já garante, via @Matches, que pageSpec (quando presente) é um
    // inteiro positivo em formato de string — Number() aqui é seguro.
    const page = pageSpec ? Number(pageSpec) : 1;

    // Carrega e valida a página ANTES de enfileirar: página fora do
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

    return this.toImageQueueService.enqueue(file.buffer, page);
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): a validação (síncrona, rápida)
  // continua aqui; só o gs em si roda no worker do BullMQ.
  async enqueueCompress(file: Express.Multer.File, quality: PdfCompressionQuality = 'ebook'): Promise<string> {
    // Diferente do Tesseract/pdftoppm, o Ghostscript NÃO falha com um PDF
    // corrompido: ele sai com código 0 e produz um PDF em branco contendo a
    // mensagem de erro dentro do próprio conteúdo (confirmado testando
    // manualmente). Validamos a estrutura com pdf-lib antes de enfileirar.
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

    return this.compressQueueService.enqueue(file.buffer, quality);
  }
}
