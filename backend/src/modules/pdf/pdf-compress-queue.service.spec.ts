import { randomBytes } from 'node:crypto';
import { PDFDocument, rgb } from '@cantoo/pdf-lib';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { PdfCompressQueueService } from './pdf-compress-queue.service.js';

async function createTestPdfWithRedPage(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([200, 200]);
  page.drawRectangle({ x: 0, y: 0, width: 200, height: 200, color: rgb(1, 0, 0) });
  const bytes = await doc.save();
  return Buffer.from(bytes);
}

async function waitForTerminalStatus(queue: PdfCompressQueueService, jobId: string, timeoutMs = 30_000) {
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
describe('PdfCompressQueueService', () => {
  let queue: PdfCompressQueueService;

  beforeAll(() => {
    queue = new PdfCompressQueueService(new HeavyJobStore());
    queue.onModuleInit();
  });

  afterAll(async () => {
    await queue.onModuleDestroy();
  });

  it('processes a real PDF compression job end-to-end (queued -> processing -> completed)', async () => {
    const pdfBytes = await createTestPdfWithRedPage();

    const jobId = await queue.enqueue(pdfBytes, 'screen');
    expect(queue.getStatus(jobId)?.status).toBe('queued');

    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.contentType).toBe('application/pdf');
    expect(record.filename).toBe('comprimido.pdf');
    expect(record.resultPath).toBeDefined();
  }, 40_000);

  it('marks a job as failed with a safe message when gs itself errors out', async () => {
    // Ghostscript NÃO falha com um "%PDF-1.4\n..." corrompido comum (sai com
    // código 0 e produz um PDF em branco — por isso a validação real de
    // estrutura acontece ANTES de enfileirar, em PdfService.enqueueCompress,
    // ver pdf.service.spec.ts). Só binário verdadeiramente aleatório derruba
    // o gs com código != 0 (confirmado testando manualmente), então é isso
    // que exercita o caminho `failed` desta fila.
    const randomBinary = randomBytes(200);

    const jobId = await queue.enqueue(randomBinary, 'ebook');
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('failed');
    expect(record.errorMessage).toBe('Não foi possível comprimir o PDF.');
  }, 40_000);

  it('returns undefined for a job that never existed', () => {
    expect(queue.getStatus('nunca-existiu')).toBeUndefined();
  });
});
