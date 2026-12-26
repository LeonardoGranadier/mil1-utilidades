import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { extractAudioFromVideo } from './extract-audio.js';
import { mediaErrorMessage } from './run-ffmpeg.js';

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/media/extract-audio`
 * (ADR-020).
 */
@Injectable()
export class VideoExtractAudioQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(VideoExtractAudioQueueService.name);
  private readonly queue: HeavyFileJobQueue;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'video-extract-audio',
      jobStore,
      async (buffer) => {
        let extracted: Buffer;
        try {
          extracted = await extractAudioFromVideo(buffer);
        } catch (error) {
          this.logger.error('Falha ao extrair áudio do vídeo', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(
            mediaErrorMessage(error, 'Não foi possível extrair o áudio deste vídeo. Verifique se o arquivo não está corrompido e se possui trilha de áudio.'),
          );
        }
        return { buffer: extracted, contentType: 'audio/mpeg', filename: 'audio.mp3' };
      },
      'VIDEO_EXTRACT_AUDIO_QUEUE_CONCURRENCY',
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
