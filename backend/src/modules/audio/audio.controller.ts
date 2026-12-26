import { Body, Controller, Get, HttpCode, Param, Post, Req, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { clientIp } from '../../common/client-ip.js';
import { streamJobResult, toJobStatusResponse, type EnqueuedJob, type JobStatusResponse } from '../../common/queue/job-response.js';
import { AudioConvertQueueService } from './audio-convert-queue.service.js';
import {
  audioMulterOptions,
  createAudioParseFilePipe,
  createTranscriptionParseFilePipe,
  transcriptionMulterOptions,
} from './audio-upload.config.js';
import { AudioService, type EnqueuedTranscriptionJob, type TranscriptionJobStatusResponse } from './audio.service.js';
import { ConvertAudioDto } from './dto/convert-audio.dto.js';
import { TranscribeAudioDto } from './dto/transcribe-audio.dto.js';
import { TranscriptionLimitService } from './transcription-limit.service.js';
import { NormalizeAudioQueueService } from './normalize-audio-queue.service.js';

// Limite global (ADR-016, 60/60s) rejeitaria polling legítimo em jobs mais
// lentos — mesmo achado do endpoint de transcrição (ADR-019). Tier próprio
// para todo endpoint de status/resultado de job deste controller.
const JOB_ENDPOINT_THROTTLE = { default: { limit: 300, ttl: 60_000 } };

@Controller('audio')
export class AudioController {
  constructor(
    private readonly audioService: AudioService,
    private readonly audioConvertQueueService: AudioConvertQueueService,
    private readonly normalizeAudioQueueService: NormalizeAudioQueueService,
    private readonly transcriptionLimitService: TranscriptionLimitService,
  ) {}

  // Sem @HeavyJob() (ADR-013 -> ADR-020): só enfileira, rápido — o trabalho
  // pesado roda no worker do BullMQ, protegido pelo `concurrency` da fila.
  @Post('convert')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  convert(
    @UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ConvertAudioDto,
  ): Promise<EnqueuedJob> {
    return this.audioConvertQueueService.enqueue(file.buffer, dto.format).then((jobId) => ({ jobId }));
  }

  @Get('convert/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getConvertStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.audioConvertQueueService.getStatus(jobId));
  }

  @Get('convert/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getConvertResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.audioConvertQueueService.getStatus(jobId));
  }

  // Sem @HeavyJob() aqui (ADR-013): esta rota só enfileira, rápida — o
  // trabalho pesado de verdade agora roda no worker do BullMQ, protegido
  // pelo próprio `concurrency` da fila (ADR-019), não pelo limitador
  // síncrono de requisições.
  @Post('transcribe')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', transcriptionMulterOptions))
  async transcribe(
    @UploadedFile(createTranscriptionParseFilePipe()) file: Express.Multer.File,
    @Body() dto: TranscribeAudioDto,
    @Req() request: Request,
  ): Promise<EnqueuedTranscriptionJob> {
    await this.transcriptionLimitService.reserve(clientIp(request), file.buffer);
    return this.audioService.enqueueTranscription(file, dto.language);
  }

  @Get('transcribe/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getTranscriptionStatus(@Param('jobId') jobId: string): TranscriptionJobStatusResponse {
    return this.audioService.getTranscriptionJob(jobId);
  }

  // Mesmo DTO da transcrição (só `language` opcional) — legenda é a mesma
  // operação, só muda o formato do resultado (ADR-033).
  @Post('subtitle')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', transcriptionMulterOptions))
  async subtitle(
    @UploadedFile(createTranscriptionParseFilePipe()) file: Express.Multer.File,
    @Body() dto: TranscribeAudioDto,
    @Req() request: Request,
  ): Promise<EnqueuedTranscriptionJob> {
    await this.transcriptionLimitService.reserve(clientIp(request), file.buffer);
    return this.audioService.enqueueSubtitle(file, dto.language);
  }

  @Get('subtitle/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getSubtitleStatus(@Param('jobId') jobId: string): TranscriptionJobStatusResponse {
    return this.audioService.getSubtitleJob(jobId);
  }

  @Post('normalize')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  normalize(@UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    return this.normalizeAudioQueueService.enqueue(file.buffer).then((jobId) => ({ jobId }));
  }

  @Get('normalize/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getNormalizeStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.normalizeAudioQueueService.getStatus(jobId));
  }

  @Get('normalize/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getNormalizeResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.normalizeAudioQueueService.getStatus(jobId));
  }
}
