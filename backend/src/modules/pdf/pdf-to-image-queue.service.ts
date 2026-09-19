import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { renderPdfPageToPng } from './render-pdf-page.js';

interface PdfToImageExtra {
  page: number;
}

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/pdf/to-image`
 * (ADR-020). A validação da página (existe no documento?) continua
 * síncrona, em `PdfService.enqueueToImage()`, ANTES de enfileirar — só o
 * `pdftoppm` em si (a parte pesada) roda no worker.
 */
@Injectable()
export class PdfToImageQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PdfToImageQueueService.name);
  private readonly queue: HeavyFileJobQueue<PdfToImageExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'pdf-to-image',
      jobStore,
      async (buffer, extra) => {
        let png: Buffer;
        try {
          png = await renderPdfPageToPng(buffer, extra.page);
        } catch (error) {
          this.logger.error('Falha ao converter PDF em imagem', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException('Não foi possível converter esta página em imagem.');
        }
        return { buffer: png, contentType: 'image/png', filename: 'pagina.png' };
      },
      'PDF_TO_IMAGE_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, page: number): Promise<string> {
    return this.queue.enqueue(buffer, { page });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
