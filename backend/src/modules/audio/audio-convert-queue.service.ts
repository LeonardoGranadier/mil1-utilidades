import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { type AudioTargetFormat, convertAudio } from './convert-audio.js';
import { mediaErrorMessage } from '../video/run-ffmpeg.js';

const CONTENT_TYPE_BY_FORMAT = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
} as const;

interface AudioConvertExtra {
  format: AudioTargetFormat;
}

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/audio/convert`
 * (ADR-020) — fila BullMQ + worker no mesmo processo, resultado (áudio
 * convertido) guardado como arquivo temporário, não em memória.
 */
@Injectable()
export class AudioConvertQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AudioConvertQueueService.name);
  private readonly queue: HeavyFileJobQueue<AudioConvertExtra>;

  constructor(jobStore: HeavyJobStore) {
    // Não injeta AudioService de propósito: AudioService usaria este
    // serviço para enfileirar (ver audio.controller.ts), o que criaria uma
    // dependência circular. Mesma lógica de erro de AudioService.convert(),
    // sem duplicar via DI.
    this.queue = new HeavyFileJobQueue(
      'audio-convert',
      jobStore,
      async (buffer, extra) => {
        let converted: Buffer;
        try {
          converted = await convertAudio(buffer, extra.format);
        } catch (error) {
          this.logger.error('Falha ao converter áudio', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException(
            mediaErrorMessage(error, 'Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.'),
          );
        }
        return { buffer: converted, contentType: CONTENT_TYPE_BY_FORMAT[extra.format], filename: `convertido.${extra.format}` };
      },
      'AUDIO_CONVERT_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, format: AudioTargetFormat): Promise<string> {
    return this.queue.enqueue(buffer, { format });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
