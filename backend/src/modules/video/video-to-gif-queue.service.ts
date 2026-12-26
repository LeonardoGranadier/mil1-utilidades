import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { videoToGif } from './video-to-gif.js';
import { mediaErrorMessage } from './run-ffmpeg.js';

/** `POST /api/v1/media/to-gif` (ADR-033). */
@Injectable()
export class VideoToGifQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(VideoToGifQueueService.name);
  private readonly queue: HeavyFileJobQueue<undefined>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'video-to-gif',
      jobStore,
      async (buffer) => {
        let gif: Buffer;
        try {
          gif = await videoToGif(buffer);
        } catch (error) {
          this.logger.error('Falha ao converter vídeo em GIF', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(mediaErrorMessage(error, 'Não foi possível converter este vídeo em GIF. Verifique se o arquivo não está corrompido.'));
        }
        return { buffer: gif, contentType: 'image/gif', filename: 'animacao.gif' };
      },
      'VIDEO_TO_GIF_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer): Promise<string> {
    return this.queue.enqueue(buffer, undefined);
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
