import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { ImagesHeicQueueService } from './images-heic-queue.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// Imagem de exemplo do próprio repositório oficial do libheif
// (strukturag/libheif, examples/example.heic — LGPL-3.0/MIT), não uma
// imagem de origem incerta baixada de um repositório qualquer. Ver ADR-027.
const SAMPLE_HEIC = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-image.heic'));

function waitForTerminalStatus(queue: ImagesHeicQueueService, jobId: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  return (async () => {
    while (Date.now() < deadline) {
      const record = queue.getStatus(jobId);
      if (record?.status === 'completed' || record?.status === 'failed') {
        return record;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    throw new Error(`Job ${jobId} não terminou dentro de ${timeoutMs}ms`);
  })();
}

// Precisa de um Redis real acessível em REDIS_URL (padrão redis://localhost:6379)
// — mesmo padrão do projeto de testar contra o binário/serviço real (ADR-019/ADR-020).
describe('ImagesHeicQueueService', () => {
  let queue: ImagesHeicQueueService;

  beforeAll(() => {
    queue = new ImagesHeicQueueService(new HeavyJobStore());
    queue.onModuleInit();
  });

  afterAll(async () => {
    await queue.onModuleDestroy();
  });

  it('converts a real HEIC image to JPEG end-to-end (queued -> processing -> completed)', async () => {
    const jobId = await queue.enqueue(SAMPLE_HEIC, 'jpeg');
    expect(queue.getStatus(jobId)?.status).toBe('queued');

    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.contentType).toBe('image/jpeg');
    expect(record.filename).toBe('convertido.jpg');
    expect(record.resultPath).toBeDefined();
  }, 40_000);

  it('converts a real HEIC image to PNG end-to-end', async () => {
    const jobId = await queue.enqueue(SAMPLE_HEIC, 'png');
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.contentType).toBe('image/png');
    expect(record.filename).toBe('convertido.png');
  }, 40_000);

  it('marks a job as failed with a safe message for a corrupted HEIC', async () => {
    const corrupted = Buffer.from('not a real heic file, just some bytes');

    const jobId = await queue.enqueue(corrupted, 'jpeg');
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('failed');
    expect(record.errorMessage).toBe('Não foi possível converter esta imagem. Verifique se o arquivo não está corrompido.');
  }, 40_000);

  it('returns undefined for a job that never existed', () => {
    expect(queue.getStatus('nunca-existiu')).toBeUndefined();
  });
});
