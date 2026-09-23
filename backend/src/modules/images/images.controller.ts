import { Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { streamJobResult, toJobStatusResponse, toTextJobStatusResponse, type EnqueuedJob, type JobStatusResponse, type TextJobStatusResponse } from '../../common/queue/job-response.js';
import { HeicToImageDto } from './dto/heic-to-image.dto.js';
import { createHeicParseFilePipe, createImageParseFilePipe, imageMulterOptions } from './image-upload.config.js';
import { ImagesHeicQueueService } from './images-heic-queue.service.js';
import { ImagesOcrQueueService } from './images-ocr-queue.service.js';
import { ImagesService, type UploadedImageInfo } from './images.service.js';

// Limite global (ADR-016, 60/60s) rejeitaria polling legítimo em jobs mais
// lentos — mesmo achado do endpoint de transcrição (ADR-019/ADR-020).
const JOB_ENDPOINT_THROTTLE = { default: { limit: 300, ttl: 60_000 } };

@Controller('images')
export class ImagesController {
  constructor(
    private readonly imagesService: ImagesService,
    private readonly ocrQueueService: ImagesOcrQueueService,
    private readonly heicQueueService: ImagesHeicQueueService,
  ) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  upload(@UploadedFile(createImageParseFilePipe()) file: Express.Multer.File): UploadedImageInfo {
    return this.imagesService.describeUpload(file);
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — o trabalho
  // pesado (tesseract) roda no worker do BullMQ. Resultado é texto (como a
  // transcrição), então cabe direto na resposta de status — sem /result.
  @Post('ocr')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  async ocr(@UploadedFile(createImageParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    const jobId = await this.ocrQueueService.enqueue(file.buffer);
    return { jobId };
  }

  @Get('ocr/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getOcrStatus(@Param('jobId') jobId: string): TextJobStatusResponse {
    return toTextJobStatusResponse(this.ocrQueueService.getStatus(jobId));
  }

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — a conversão
  // em si (heic-convert, WASM) roda no worker do BullMQ, protegida pelo
  // `concurrency` da fila (ADR-027).
  @Post('heic-to-image')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  async heicToImage(
    @UploadedFile(createHeicParseFilePipe()) file: Express.Multer.File,
    @Body() dto: HeicToImageDto,
  ): Promise<EnqueuedJob> {
    const jobId = await this.heicQueueService.enqueue(file.buffer, dto.format ?? 'jpeg');
    return { jobId };
  }

  @Get('heic-to-image/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getHeicToImageStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.heicQueueService.getStatus(jobId));
  }

  @Get('heic-to-image/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getHeicToImageResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.heicQueueService.getStatus(jobId));
  }
}
