import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { convertVideo, type VideoQuality, type VideoTargetFormat } from './convert-video.js';
import { mediaErrorMessage } from './run-ffmpeg.js';

const CONTENT_TYPE_BY_FORMAT = {
  mp4: 'video/mp4',
  webm: 'video/webm',
} as const;

interface VideoConvertExtra {
  format: VideoTargetFormat;
  quality: VideoQuality;
}

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/media/convert-video`
 * (ADR-020) — o resultado aqui é o maior de todos os endpoints (até
 * ~300MB), reforçando por que o resultado é guardado em disco, não em
 * memória (ver HeavyFileJobQueue).
 */
@Injectable()
export class VideoConvertQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(VideoConvertQueueService.name);
  private readonly queue: HeavyFileJobQueue<VideoConvertExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'video-convert',
      jobStore,
      async (buffer, extra) => {
        let converted: Buffer;
        try {
          converted = await convertVideo(buffer, extra.format, extra.quality);
        } catch (error) {
          this.logger.error('Falha ao converter vídeo', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(mediaErrorMessage(error, 'Não foi possível converter este vídeo. Verifique se o arquivo não está corrompido.'));
        }
        return {
          buffer: converted,
          contentType: CONTENT_TYPE_BY_FORMAT[extra.format],
          filename: `convertido.${extra.format}`,
        };
      },
      'VIDEO_CONVERT_QUEUE_CONCURRENCY',
      // Padrão menor que o geral (3): transcodificação de vídeo é a
      // operação mais pesada do projeto — mesma lição do ADR-020 (worker
      // dedicado, não reaproveitar um valor genérico sem pensar no
      // perfil real de CPU da operação).
      1,
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, format: VideoTargetFormat, quality: VideoQuality): Promise<string> {
    return this.queue.enqueue(buffer, { format, quality });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
