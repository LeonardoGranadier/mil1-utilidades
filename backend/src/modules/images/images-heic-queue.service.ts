import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { convertHeicImage, type HeicTargetFormat } from './convert-heic-image.js';

interface HeicToImageExtra {
  format: HeicTargetFormat;
}

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/images/heic-to-image`
 * (ADR-020/ADR-027). Diferente das outras filas, a conversão em si não roda
 * um processo filho — `heic-convert` é WASM puro dentro do próprio worker do
 * BullMQ — mas continua CPU-intensiva o bastante (medido testando: 0.4-4s
 * por imagem) pra não bloquear a requisição HTTP.
 */
@Injectable()
export class ImagesHeicQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ImagesHeicQueueService.name);
  private readonly queue: HeavyFileJobQueue<HeicToImageExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'images-heic-to-image',
      jobStore,
      async (buffer, extra) => {
        let converted: Buffer;
        try {
          converted = await convertHeicImage(buffer, extra.format);
        } catch (error) {
          this.logger.error('Falha ao converter HEIC', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException('Não foi possível converter esta imagem. Verifique se o arquivo não está corrompido.');
        }
        const extension = extra.format === 'png' ? 'png' : 'jpg';
        return {
          buffer: converted,
          contentType: extra.format === 'png' ? 'image/png' : 'image/jpeg',
          filename: `convertido.${extension}`,
        };
      },
      'HEIC_TO_IMAGE_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, format: HeicTargetFormat): Promise<string> {
    return this.queue.enqueue(buffer, { format });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
