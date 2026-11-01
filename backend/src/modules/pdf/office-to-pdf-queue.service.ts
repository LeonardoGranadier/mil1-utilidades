import { Injectable, type OnModuleDestroy, type OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { detectDocumentType, type DocumentType } from '../../common/validators/detect-document-type.js';
import { CONVERTER_UNAVAILABLE_MESSAGE, type ConvertOptions, convertDocumentToPdf, getGotenbergConfig } from './convert-document-to-pdf.js';

interface OfficeToPdfExtra {
  type: DocumentType;
  options: ConvertOptions;
}

/**
 * Word, planilha e apresentação → PDF (ADR-085/086) — mesma fila em BullMQ
 * das outras operações pesadas (ADR-020).
 *
 * **Uma fila só** para as três ferramentas, com concorrência padrão 1: o
 * Gotenberg usa uma única instância do LibreOffice. Três filas separadas
 * mandariam até três conversões ao mesmo tempo para ela, e as de trás
 * esperariam dentro do Gotenberg contando o timeout dele (60s), em vez de
 * esperar aqui na fila.
 */
@Injectable()
export class OfficeToPdfQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly queue: HeavyFileJobQueue<OfficeToPdfExtra>;

  constructor(jobStore: HeavyJobStore) {
    this.queue = new HeavyFileJobQueue(
      'office-to-pdf',
      jobStore,
      async (buffer, extra) => ({
        buffer: await convertDocumentToPdf(buffer, extra.type, extra.options),
        contentType: 'application/pdf',
        filename: 'documento.pdf',
      }),
      'OFFICE_TO_PDF_QUEUE_CONCURRENCY',
      1,
    );
  }

  onModuleInit(): void {
    this.queue.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.stop();
  }

  /** O arquivo já passou pelo `DocumentSignatureValidator` (família certa);
   * o tipo é detectado de novo aqui pra decidir a extensão enviada ao
   * LibreOffice. */
  enqueue(file: Express.Multer.File, options: ConvertOptions = {}): Promise<string> {
    // Falha cedo (antes de enfileirar) se o serviço não está configurado —
    // o usuário recebe 503 na hora, em vez de esperar um job que vai falhar.
    if (!getGotenbergConfig()) {
      throw new ServiceUnavailableException(CONVERTER_UNAVAILABLE_MESSAGE);
    }
    const type = detectDocumentType(file.buffer);
    if (!type) {
      throw new ServiceUnavailableException(CONVERTER_UNAVAILABLE_MESSAGE); // inalcançável: validado no pipe
    }
    return this.queue.enqueue(file.buffer, { type, options });
  }

  getStatus(jobId: string) {
    return this.queue.getStatus(jobId);
  }
}
