import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { normalizeAudio } from './normalize-audio.js';
import { mediaErrorMessage } from '../video/run-ffmpeg.js';

/**
 * `POST /api/v1/audio/normalize` (ADR-033) — mesmo padrão de fila do
 * `AudioConvertQueueService` (ADR-020).
 */
@Injectable()
export class NormalizeAudioQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NormalizeAudioQueueService.name);
  private readonly queue: HeavyFileJobQueue<undefined>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'audio-normalize',
      jobStore,
      async (buffer) => {
        let normalized: Buffer;
        try {
          normalized = await normalizeAudio(buffer);
        } catch (error) {
          this.logger.error('Falha ao normalizar volume do áudio', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(
            mediaErrorMessage(error, 'Não foi possível normalizar o volume deste áudio. Verifique se o arquivo não está corrompido.'),
          );
        }
        return { buffer: normalized, contentType: 'audio/mpeg', filename: 'normalizado.mp3' };
      },
      'AUDIO_NORMALIZE_QUEUE_CONCURRENCY',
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
