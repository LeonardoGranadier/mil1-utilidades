import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { HeavyMultiFileJobQueue } from '../../common/queue/heavy-multi-file-job-queue.js';
import { createSoundSticker, SoundStickerInputError } from './sound-sticker.js';

interface SoundStickerOptions {
  start: number;
  duration: number;
}

/** `POST /api/v1/media/sound-sticker` (ADR-099). */
@Injectable()
export class SoundStickerQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SoundStickerQueueService.name);
  private readonly queue: HeavyMultiFileJobQueue<SoundStickerOptions>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyMultiFileJobQueue<SoundStickerOptions>(
      'sound-sticker',
      jobStore,
      async ([image, audio], { start, duration }) => {
        try {
          const buffer = await createSoundSticker(image, audio, start, duration);
          return { buffer, contentType: 'video/mp4', filename: 'figurinha-com-som.mp4' };
        } catch (error) {
          this.logger.error('Falha ao criar figurinha com som', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(
            error instanceof SoundStickerInputError
              ? error.message
              : 'Não foi possível criar a figurinha com som. Verifique se a imagem e o áudio não estão corrompidos.',
          );
        }
      },
      'SOUND_STICKER_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(image: Buffer, audio: Buffer, options: SoundStickerOptions): Promise<string> {
    return this.queue.enqueue([image, audio], options);
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
