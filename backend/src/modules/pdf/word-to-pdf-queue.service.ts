import { Injectable, type OnModuleDestroy, type OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { detectDocumentType, type DocumentType } from '../../common/validators/detect-document-type.js';
import { CONVERTER_UNAVAILABLE_MESSAGE, convertDocumentToPdf, getGotenbergConfig } from './convert-document-to-pdf.js';

interface WordToPdfExtra {
  type: DocumentType;
}

/**
 * `POST /api/v1/pdf/from-word` (ADR-085) — mesma fila em BullMQ das outras
 * operações pesadas (ADR-020). Concorrência padrão 1: o Gotenberg usa uma
 * única instância do LibreOffice e enfileira o resto de qualquer forma.
 */
@Injectable()
export class WordToPdfQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly queue: HeavyFileJobQueue<WordToPdfExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'word-to-pdf',
      jobStore,
      async (buffer, extra) => ({
        buffer: await convertDocumentToPdf(buffer, extra.type),
        contentType: 'application/pdf',
        filename: 'documento.pdf',
      }),
      'WORD_TO_PDF_QUEUE_CONCURRENCY',
      1,
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  /** O arquivo já passou pelo `DocumentSignatureValidator`; o tipo é
   * detectado de novo aqui pra decidir a extensão enviada ao LibreOffice. */
  enqueue(file: Express.Multer.File): Promise<string> {
    // Falha cedo (antes de enfileirar) se o serviço não está configurado —
    // o usuário recebe 503 na hora, em vez de esperar um job que vai falhar.
    if (!getGotenbergConfig()) {
      throw new ServiceUnavailableException(CONVERTER_UNAVAILABLE_MESSAGE);
    }
    const type = detectDocumentType(file.buffer);
    if (!type) {
      throw new ServiceUnavailableException(CONVERTER_UNAVAILABLE_MESSAGE); // inalcançável: validado no pipe
    }
    return this.queue.enqueue(file.buffer, { type });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
