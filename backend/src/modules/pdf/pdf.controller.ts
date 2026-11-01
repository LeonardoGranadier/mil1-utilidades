import { Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { streamJobResult, toJobStatusResponse, type EnqueuedJob, type JobStatusResponse } from '../../common/queue/job-response.js';
import { CompressPdfDto } from './dto/compress-pdf.dto.js';
import { ProtectPdfDto } from './dto/protect-pdf.dto.js';
import { RotatePdfDto } from './dto/rotate-pdf.dto.js';
import { SelectPagesDto } from './dto/select-pages.dto.js';
import { SplitPdfDto } from './dto/split-pdf.dto.js';
import { ToImageDto } from './dto/to-image.dto.js';
import { UnlockPdfDto } from './dto/unlock-pdf.dto.js';
import { WatermarkPdfDto } from './dto/watermark-pdf.dto.js';
import { createImageToPdfParseFilePipe, imageToPdfMulterOptions } from './image-to-pdf-upload.config.js';
import { createPdfParseFilePipe, MAX_MERGE_FILES, pdfMulterOptions } from './pdf-upload.config.js';
import { PdfCompressQueueService } from './pdf-compress-queue.service.js';
import { PdfToImageQueueService } from './pdf-to-image-queue.service.js';
import { PdfService } from './pdf.service.js';
import { createWordParseFilePipe, wordMulterOptions } from './word-upload.config.js';
import { WordToPdfQueueService } from './word-to-pdf-queue.service.js';

// Limite global (ADR-016, 60/60s) rejeitaria polling legítimo em jobs mais
// lentos — mesmo achado do endpoint de transcrição (ADR-019/ADR-020).
const JOB_ENDPOINT_THROTTLE = { default: { limit: 300, ttl: 60_000 } };

@Controller('pdf')
export class PdfController {
  constructor(
    private readonly pdfService: PdfService,
    private readonly compressQueueService: PdfCompressQueueService,
    private readonly toImageQueueService: PdfToImageQueueService,
    private readonly wordToPdfQueueService: WordToPdfQueueService,
  ) {}

  @Post('merge')
  @UseInterceptors(FilesInterceptor('files', MAX_MERGE_FILES, pdfMulterOptions))
  async merge(@UploadedFiles(createPdfParseFilePipe()) files: Express.Multer.File[]): Promise<StreamableFile> {
    const merged = await this.pdfService.merge(files);

    return new StreamableFile(merged, {
      type: 'application/pdf',
      disposition: 'attachment; filename="mesclado.pdf"',
    });
  }

  @Post('select-pages')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async selectPages(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: SelectPagesDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.selectPages(file, dto.pages);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="paginas-selecionadas.pdf"',
    });
  }

  @Post('split')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async split(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: SplitPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.split(file, dto.groups);

    return new StreamableFile(result, {
      type: 'application/zip',
      disposition: 'attachment; filename="paginas-separadas.zip"',
    });
  }

  @Post('from-image')
  @UseInterceptors(FileInterceptor('file', imageToPdfMulterOptions))
  async fromImage(@UploadedFile(createImageToPdfParseFilePipe()) file: Express.Multer.File): Promise<StreamableFile> {
    const result = await this.pdfService.fromImage(file);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="imagem.pdf"',
    });
  }

  @Post('rotate')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async rotate(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: RotatePdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.rotate(file, dto.angle);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="girado.pdf"',
    });
  }

  @Post('watermark')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async watermark(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: WatermarkPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.watermark(file, dto.text);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="com-marca-dagua.pdf"',
    });
  }

  @Post('page-numbers')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async addPageNumbers(@UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File): Promise<StreamableFile> {
    const result = await this.pdfService.addPageNumbers(file);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="numerado.pdf"',
    });
  }

  @Post('protect')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async protect(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ProtectPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.protect(file, dto.password);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="protegido.pdf"',
    });
  }

  @Post('unlock')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async unlock(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: UnlockPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.unlock(file, dto.password);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="desbloqueado.pdf"',
    });
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — o trabalho
  // pesado (pdftoppm) roda no worker do BullMQ, protegido pelo `concurrency`
  // da fila. A validação de página continua síncrona em PdfService.
  @Post('to-image')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async toImage(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ToImageDto,
  ): Promise<EnqueuedJob> {
    const jobId = await this.pdfService.enqueueToImage(file, dto.page);
    return { jobId };
  }

  @Get('to-image/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getToImageStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.toImageQueueService.getStatus(jobId));
  }

  @Get('to-image/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getToImageResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.toImageQueueService.getStatus(jobId));
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — o trabalho
  // pesado (gs) roda no worker do BullMQ. A validação de estrutura do PDF
  // (ADR-011) continua síncrona em PdfService.
  @Post('compress')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async compress(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: CompressPdfDto,
  ): Promise<EnqueuedJob> {
    const jobId = await this.pdfService.enqueueCompress(file, dto.quality);
    return { jobId };
  }

  @Get('compress/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getCompressStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.compressQueueService.getStatus(jobId));
  }

  @Get('compress/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getCompressResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.compressQueueService.getStatus(jobId));
  }

  // Word/ODF → PDF (ADR-085): conversão no Gotenberg (serviço separado, rede
  // privada). Só enfileira; o tipo é validado pelo conteúdo no pipe.
  @Post('from-word')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', wordMulterOptions))
  async fromWord(@UploadedFile(createWordParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    const jobId = await this.wordToPdfQueueService.enqueue(file);
    return { jobId };
  }

  @Get('from-word/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getFromWordStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.wordToPdfQueueService.getStatus(jobId));
  }

  @Get('from-word/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getFromWordResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.wordToPdfQueueService.getStatus(jobId));
  }
}
