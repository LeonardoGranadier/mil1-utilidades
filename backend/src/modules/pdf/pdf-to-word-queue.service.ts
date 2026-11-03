import { Injectable, type OnModuleDestroy, type OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { convertPdfToWord, getPdfToWordConfig, OCR_NOTE, PDF_TO_WORD_UNAVAILABLE_MESSAGE } from './convert-pdf-to-word.js';

const DOCX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/**
 * PDF → Word (ADR-093) na fila em BullMQ das operações pesadas (ADR-020).
 * Concorrência padrão 1: o serviço converte um PDF por vez (pdf2docx e OCR
 * usam muita CPU); esperar aqui na fila é melhor do que esperar lá dentro,
 * contando o timeout dele.
 */
@Injectable()
export class PdfToWordQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly queue: HeavyFileJobQueue;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'pdf-to-word',
      jobStore,
      async (buffer) => {
        const { buffer: docx, mode } = await convertPdfToWord(buffer);
        return {
          buffer: docx,
          contentType: DOCX_CONTENT_TYPE,
          filename: 'documento.docx',
          note: mode === 'ocr' ? OCR_NOTE : undefined,
        };
      },
      'PDF_TO_WORD_QUEUE_CONCURRENCY',
      1,
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  /** O arquivo já passou pelo pipe de PDF (assinatura e tamanho). */
  enqueue(file: Express.Multer.File): Promise<string> {
    // Sem o serviço configurado, 503 na hora, em vez de um job que vai falhar.
    if (!getPdfToWordConfig()) {
      throw new ServiceUnavailableException(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
    }
    return this.queue.enqueue(file.buffer, undefined);
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
