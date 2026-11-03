import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { detectMediaType } from '../../common/validators/detect-media-type.js';
import { streamJobResult, toJobStatusResponse, type EnqueuedJob, type JobStatusResponse } from '../../common/queue/job-response.js';
import { ConvertVideoDto } from './dto/convert-video.dto.js';
import { ExtractFrameDto } from './dto/extract-frame.dto.js';
import { SpeedMediaDto } from './dto/speed-media.dto.js';
import { TrimMediaDto } from './dto/trim-media.dto.js';
import { ExtractFrameQueueService } from './extract-frame-queue.service.js';
import { MergeMediaQueueService } from './merge-media-queue.service.js';
import { MIN_SPEED, MAX_SPEED } from './speed-media.js';
import { MuteVideoQueueService } from './mute-video-queue.service.js';
import { SpeedMediaQueueService } from './speed-media-queue.service.js';
import { TrimMediaQueueService } from './trim-media-queue.service.js';
import { MAX_MERGE_MEDIA_FILES, createMediaParseFilePipe, createVideoParseFilePipe, mediaMulterOptions, mergeMediaMulterOptions, videoMulterOptions } from './video-upload.config.js';
import { VideoConvertQueueService } from './video-convert-queue.service.js';
import { VideoExtractAudioQueueService } from './video-extract-audio-queue.service.js';
import { VideoToGifQueueService } from './video-to-gif-queue.service.js';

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
    private readonly trimQueueService: TrimMediaQueueService,
    private readonly mergeQueueService: MergeMediaQueueService,
    private readonly toGifQueueService: VideoToGifQueueService,
    private readonly extractFrameQueueService: ExtractFrameQueueService,
    private readonly muteQueueService: MuteVideoQueueService,
    private readonly speedQueueService: SpeedMediaQueueService,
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

  // Corta áudio OU vídeo — aceita os dois, tipo detectado pelo conteúdo
  // real do arquivo (ADR-033).
  @Post('trim')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', mediaMulterOptions))
  async trim(@UploadedFile(createMediaParseFilePipe()) file: Express.Multer.File, @Body() dto: TrimMediaDto): Promise<EnqueuedJob> {
    const jobId = await this.trimQueueService.enqueue(file.buffer, dto.start, dto.end);
    return { jobId };
  }

  @Get('trim/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getTrimStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.trimQueueService.getStatus(jobId));
  }

  @Get('trim/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getTrimResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.trimQueueService.getStatus(jobId));
  }

  // Junta 2+ áudios OU vídeos (todos do mesmo tipo) — validação síncrona
  // (quantidade mínima, mesmo tipo) antes de enfileirar, mesmo padrão de
  // "Juntar PDFs" (400 imediato em vez de esperar o job falhar depois).
  @Post('merge')
  @HttpCode(202)
  @UseInterceptors(FilesInterceptor('files', MAX_MERGE_MEDIA_FILES, mergeMediaMulterOptions))
  async merge(@UploadedFiles(createMediaParseFilePipe()) files: Express.Multer.File[]): Promise<EnqueuedJob> {
    if (files.length < 2) {
      throw new BadRequestException('Envie pelo menos 2 arquivos para juntar.');
    }
    const kinds = new Set(files.map((file) => detectMediaType(file.buffer)?.kind));
    if (kinds.size > 1) {
      throw new BadRequestException('Todos os arquivos precisam ser do mesmo tipo (só áudios, ou só vídeos) para serem juntados.');
    }

    const jobId = await this.mergeQueueService.enqueue(files.map((file) => file.buffer));
    return { jobId };
  }

  @Get('merge/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getMergeStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.mergeQueueService.getStatus(jobId));
  }

  @Get('merge/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getMergeResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.mergeQueueService.getStatus(jobId));
  }

  @Post('to-gif')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async toGif(@UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    const jobId = await this.toGifQueueService.enqueue(file.buffer);
    return { jobId };
  }

  @Get('to-gif/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getToGifStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.toGifQueueService.getStatus(jobId));
  }

  @Get('to-gif/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getToGifResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.toGifQueueService.getStatus(jobId));
  }

  @Post('extract-frame')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async extractFrame(
    @UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ExtractFrameDto,
  ): Promise<EnqueuedJob> {
    const jobId = await this.extractFrameQueueService.enqueue(file.buffer, dto.timestamp);
    return { jobId };
  }

  @Get('extract-frame/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getExtractFrameStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.extractFrameQueueService.getStatus(jobId));
  }

  @Get('extract-frame/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getExtractFrameResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.extractFrameQueueService.getStatus(jobId));
  }

  @Post('mute')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async mute(@UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File): Promise<EnqueuedJob> {
    const jobId = await this.muteQueueService.enqueue(file.buffer);
    return { jobId };
  }

  @Get('mute/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getMuteStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.muteQueueService.getStatus(jobId));
  }

  @Get('mute/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getMuteResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.muteQueueService.getStatus(jobId));
  }

  // Acelera/desacelera áudio OU vídeo — aceita os dois, tipo detectado
  // pelo conteúdo real do arquivo (ADR-033).
  @Post('speed')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', mediaMulterOptions))
  async speed(@UploadedFile(createMediaParseFilePipe()) file: Express.Multer.File, @Body() dto: SpeedMediaDto): Promise<EnqueuedJob> {
    const factor = Number(dto.factor);
    if (factor < MIN_SPEED || factor > MAX_SPEED) {
      throw new BadRequestException(`O fator de velocidade deve estar entre ${MIN_SPEED} e ${MAX_SPEED}.`);
    }
    const jobId = await this.speedQueueService.enqueue(file.buffer, factor);
    return { jobId };
  }

  @Get('speed/:jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getSpeedStatus(@Param('jobId') jobId: string): JobStatusResponse {
    return toJobStatusResponse(this.speedQueueService.getStatus(jobId));
  }

  @Get('speed/:jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getSpeedResult(@Param('jobId') jobId: string): StreamableFile {
    return streamJobResult(this.speedQueueService.getStatus(jobId));
  }
}
