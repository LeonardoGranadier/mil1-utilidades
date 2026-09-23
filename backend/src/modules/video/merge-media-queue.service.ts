import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyMultiFileJobQueue } from '../../common/queue/heavy-multi-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { mergeMedia } from './merge-media.js';

/** `POST /api/v1/media/merge` (ADR-033) — junta 2+ áudios OU vídeos (todos
 * do mesmo tipo). Único endpoint pesado do projeto com múltiplos arquivos
 * de entrada — usa `HeavyMultiFileJobQueue`, não `HeavyFileJobQueue`. */
@Injectable()
export class MergeMediaQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MergeMediaQueueService.name);
  private readonly queue: HeavyMultiFileJobQueue<undefined>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyMultiFileJobQueue(
      'media-merge',
      jobStore,
      async (buffers) => {
        try {
          const result = await mergeMedia(buffers);
          return { buffer: result.buffer, contentType: result.contentType, filename: `unido.${result.extension}` };
        } catch (error) {
          this.logger.error('Falha ao juntar mídia', error instanceof Error ? error.message : String(error));
          const message = error instanceof Error && error.message.startsWith('Todos os arquivos') ? error.message : null;
          throw new InternalServerErrorException(message ?? 'Não foi possível juntar esses arquivos. Verifique se eles não estão corrompidos.');
        }
      },
      'MEDIA_MERGE_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffers: Buffer[]): Promise<string> {
    return this.queue.enqueue(buffers, undefined);
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
