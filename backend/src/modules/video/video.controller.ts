import { Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { streamJobResult, toJobStatusResponse, type EnqueuedJob, type JobStatusResponse } from '../../common/queue/job-response.js';
import { ConvertVideoDto } from './dto/convert-video.dto.js';
import { createVideoParseFilePipe, videoMulterOptions } from './video-upload.config.js';
import { VideoConvertQueueService } from './video-convert-queue.service.js';
import { VideoExtractAudioQueueService } from './video-extract-audio-queue.service.js';

// Limite global (ADR-016, 60/60s) rejeitaria polling legítimo em jobs mais
// lentos — mesmo achado do endpoint de transcrição (ADR-019/ADR-020).
const JOB_ENDPOINT_THROTTLE = { default: { limit: 300, ttl: 60_000 } };

// Prefixo "media" (não "video"): endpoint documentado em SKILL.md §19 como
// POST /api/v1/media/extract-audio.
@Controller('media')
export class VideoController {
  constructor(
    private readonly extractAudioQueueService: VideoExtractAudioQueueService,
    private readonly convertQueueService: VideoConvertQueueService,
  ) {}

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — o trabalho
  // pesado roda no worker do BullMQ, protegido pelo `concurrency` da fila.
  @Post('extract-audio')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async extractAudio(@UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    const jobId = await this.extractAudioQueueService.enqueue(file.buffer);
    return { jobId };
  }

  @Get('extract-audio/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getExtractAudioStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.extractAudioQueueService.getStatus(jobId));
  }

  @Get('extract-audio/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getExtractAudioResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.extractAudioQueueService.getStatus(jobId));
  }

  @Post('convert-video')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async convertVideo(
    @UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ConvertVideoDto,
  ): Promise<EnqueuedJob> {
    // Mesmo padrão do dto: "medium" quando quality não vier no formulário.
    const jobId = await this.convertQueueService.enqueue(file.buffer, dto.format, dto.quality ?? 'medium');
    return { jobId };
  }

  @Get('convert-video/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getConvertVideoStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.convertQueueService.getStatus(jobId));
  }

  @Get('convert-video/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getConvertVideoResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.convertQueueService.getStatus(jobId));
  }
}
