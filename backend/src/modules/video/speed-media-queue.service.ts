import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { speedMedia } from './speed-media.js';
import { mediaErrorMessage } from './run-ffmpeg.js';

interface SpeedMediaExtra {
  factor: number;
}

/** `POST /api/v1/media/speed` (ADR-033) — acelera/desacelera áudio OU
 * vídeo, o tipo é detectado pelo conteúdo real do arquivo (`speedMedia`). */
@Injectable()
export class SpeedMediaQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SpeedMediaQueueService.name);
  private readonly queue: HeavyFileJobQueue<SpeedMediaExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'media-speed',
      jobStore,
      async (buffer, extra) => {
        try {
          const result = await speedMedia(buffer, extra.factor);
          return { buffer: result.buffer, contentType: result.contentType, filename: `velocidade.${result.extension}` };
        } catch (error) {
          this.logger.error('Falha ao ajustar velocidade', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(mediaErrorMessage(error, 'Não foi possível ajustar a velocidade desse arquivo. Verifique se ele não está corrompido.'));
        }
      },
      'MEDIA_SPEED_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, factor: number): Promise<string> {
    return this.queue.enqueue(buffer, { factor });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
