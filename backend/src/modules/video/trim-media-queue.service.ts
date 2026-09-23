import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { trimMedia } from './trim-media.js';

interface TrimMediaExtra {
  start: string;
  end: string;
}

/** `POST /api/v1/media/trim` (ADR-033) — corta áudio OU vídeo, o tipo é
 * detectado pelo conteúdo real do arquivo (`trimMedia`). */
@Injectable()
export class TrimMediaQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TrimMediaQueueService.name);
  private readonly queue: HeavyFileJobQueue<TrimMediaExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'media-trim',
      jobStore,
      async (buffer, extra) => {
        try {
          const result = await trimMedia(buffer, extra.start, extra.end);
          return { buffer: result.buffer, contentType: result.contentType, filename: `cortado.${result.extension}` };
        } catch (error) {
          this.logger.error('Falha ao cortar mídia', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException('Não foi possível cortar esse arquivo. Verifique se ele não está corrompido.');
        }
      },
      'MEDIA_TRIM_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, start: string, end: string): Promise<string> {
    return this.queue.enqueue(buffer, { start, end });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
