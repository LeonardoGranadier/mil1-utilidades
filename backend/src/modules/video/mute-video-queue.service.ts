import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { muteVideo } from './mute-video.js';
import { mediaErrorMessage } from './run-ffmpeg.js';

/** `POST /api/v1/media/mute` (ADR-033). */
@Injectable()
export class MuteVideoQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MuteVideoQueueService.name);
  private readonly queue: HeavyFileJobQueue<undefined>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'media-mute',
      jobStore,
      async (buffer) => {
        let muted: Buffer;
        try {
          muted = await muteVideo(buffer);
        } catch (error) {
          this.logger.error('Falha ao remover áudio do vídeo', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(mediaErrorMessage(error, 'Não foi possível remover o áudio deste vídeo. Verifique se o arquivo não está corrompido.'));
        }
        return { buffer: muted, contentType: 'video/mp4', filename: 'mudo.mp4' };
      },
      'MEDIA_MUTE_QUEUE_CONCURRENCY',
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
