import { Injectable, InternalServerErrorException, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { compressPdf, type PdfCompressionQuality } from './compress-pdf.js';

interface PdfCompressExtra {
  quality: PdfCompressionQuality;
}

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/pdf/compress`
 * (ADR-020). A validação de estrutura do PDF (`PDFDocument.load` +
 * `getPageCount()` — ADR-011, Ghostscript não detecta PDF corrompido
 * sozinho) continua síncrona, em `PdfService.enqueueCompress()`, ANTES de
 * enfileirar — só o `gs` em si (a parte pesada) roda no worker.
 */
@Injectable()
export class PdfCompressQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PdfCompressQueueService.name);
  private readonly queue: HeavyFileJobQueue<PdfCompressExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'pdf-compress',
      jobStore,
      async (buffer, extra) => {
        let compressed: Buffer;
        try {
          compressed = await compressPdf(buffer, extra.quality);
        } catch (error) {
          this.logger.error('Falha ao comprimir PDF', error instanceof Error ? error.message : String(error));
          throw new InternalServerErrorException('Não foi possível comprimir o PDF.');
        }
        return { buffer: compressed, contentType: 'application/pdf', filename: 'comprimido.pdf' };
      },
      'PDF_COMPRESS_QUEUE_CONCURRENCY',
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  enqueue(buffer: Buffer, quality: PdfCompressionQuality): Promise<string> {
    return this.queue.enqueue(buffer, { quality });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
