import { PDFDocument, rgb } from '@cantoo/pdf-lib';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { PdfToImageQueueService } from './pdf-to-image-queue.service.js';

async function createTestPdfWithRedPage(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([200, 200]);
  page.drawRectangle({ x: 0, y: 0, width: 200, height: 200, color: rgb(1, 0, 0) });
  const bytes = await doc.save();
  return Buffer.from(bytes);
}

async function waitForTerminalStatus(queue: PdfToImageQueueService, jobId: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const record = queue.getStatus(jobId);
    if (record?.status === 'completed' || record?.status === 'failed') {
      return record;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Job ${jobId} não terminou dentro de ${timeoutMs}ms`);
}

// Precisa de um Redis real acessível em REDIS_URL (padrão redis://localhost:6379)
// — mesmo padrão do projeto de testar contra o binário/serviço real (ADR-019/ADR-020),
// não mockar BullMQ.
describe('PdfToImageQueueService', () => {
  let queue: PdfToImageQueueService;

  beforeAll(() => {
    queue = new PdfToImageQueueService(new HeavyJobStore());
    queue.onModuleInit();
  });

  afterAll(async () => {
    await queue.onModuleDestroy();
  });

  it('processes a real PDF-to-PNG job end-to-end (queued -> processing -> completed)', async () => {
    const pdfBytes = await createTestPdfWithRedPage();

    const jobId = await queue.enqueue(pdfBytes, 1);
    expect(queue.getStatus(jobId)?.status).toBe('queued');

    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.contentType).toBe('image/png');
    expect(record.filename).toBe('pagina.png');
    expect(record.resultPath).toBeDefined();
  }, 40_000);

  it('marks a job as failed with a safe message for a corrupted PDF', async () => {
    const corrupted = Buffer.from('%PDF-1.4\nisto não é um PDF de verdade');

    const jobId = await queue.enqueue(corrupted, 1);
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('failed');
    expect(record.errorMessage).toBe('Não foi possível converter esta página em imagem.');
  }, 40_000);

  it('returns undefined for a job that never existed', () => {
    expect(queue.getStatus('nunca-existiu')).toBeUndefined();
  });
});
