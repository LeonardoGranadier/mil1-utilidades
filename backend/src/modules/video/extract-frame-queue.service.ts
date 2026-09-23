import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { extractVideoFrame } from './extract-video-frame.js';

interface ExtractFrameExtra {
  timestamp: string;
}

/** `POST /api/v1/media/extract-frame` (ADR-033). */
@Injectable()
export class ExtractFrameQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ExtractFrameQueueService.name);
  private readonly queue: HeavyFileJobQueue<ExtractFrameExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'media-extract-frame',
      jobStore,
      async (buffer, extra) => {
        let frame: Buffer;
        try {
          frame = await extractVideoFrame(buffer, extra.timestamp);
        } catch (error) {
          this.logger.error('Falha ao extrair frame do vídeo', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(
            error instanceof Error && error.message.includes('dentro da duração')
              ? error.message
              : 'Não foi possível extrair um frame deste vídeo. Verifique se o arquivo não está corrompido.',
          );
        }
        return { buffer: frame, contentType: 'image/png', filename: 'frame.png' };
      },
      'MEDIA_EXTRACT_FRAME_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, timestamp: string): Promise<string> {
    return this.queue.enqueue(buffer, { timestamp });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
