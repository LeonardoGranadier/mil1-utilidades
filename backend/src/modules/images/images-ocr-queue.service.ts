import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { HeavyFileJobQueue } from '../../common/queue/heavy-file-job-queue.js';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { OcrService } from './ocr/ocr.service.js';

/**
 * Generaliza o piloto de transcrição (ADR-019) para `POST /api/v1/images/ocr`
 * (ADR-020) — igual à transcrição (e diferente dos outros 5 endpoints), o
 * resultado é texto, não arquivo: cabe inteiro na resposta de status, sem
 * endpoint `/result` separado (ver HeavyFileJobQueue's TextJobResult).
 *
 * TesseractOcrService.extractText já embrulha erros numa mensagem segura
 * (InternalServerErrorException) antes de propagar — não precisa de
 * try/catch próprio aqui, diferente dos wrappers de PDF/vídeo que chamam
 * funções "cruas" (compressPdf, convertVideo etc).
 */
@Injectable()
export class ImagesOcrQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly queue: HeavyFileJobQueue<undefined>;

  constructor(
    private readonly ocrService: OcrService,
    jobStore: HeavyJobStore,
  ) {
    this.queue = new HeavyFileJobQueue(
      'images-ocr',
      jobStore,
      async (buffer) => {
        const text = await this.ocrService.extractText(buffer);
        return { text };
      },
      'OCR_QUEUE_CONCURRENCY',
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
