import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { Queue, Worker } from 'bullmq';
import { dropFinishedJobs } from './finished-jobs.js';
import { HeavyFileJobQueue } from './heavy-file-job-queue.js';
import { HeavyJobStore } from './heavy-job-store.service.js';
import { redisConnectionOptions } from './redis-connection.js';

// Precisa de um Redis real em REDIS_URL, como os outros testes de fila.
describe('finished jobs', () => {
  const name = `teste-limpeza-${randomUUID()}`;
  let inspector: Queue;

  beforeAll(() => {
    inspector = new Queue(name, { connection: redisConnectionOptions() });
  });

  afterAll(async () => {
    await inspector.obliterate({ force: true });
    await inspector.close();
  });

  const finished = () => inspector.getJobCountByTypes('completed', 'failed');

  it('drops leftovers on start, then every job as it ends, keeping status and message', async () => {
    // Jobs terminados como os de antes do ADR-134, sem opção de remoção.
    const old = new Worker(name, async (job) => (job.name === 'ruim' ? Promise.reject(new Error('x')) : null), {
      connection: redisConnectionOptions(),
    });
    await inspector.add('bom', {});
    await inspector.add('ruim', {});
    await vi.waitFor(async () => expect(await finished()).toBe(2), 10_000);
    await old.close();

    const store = new HeavyJobStore();
    const queue = new HeavyFileJobQueue<boolean>(
      name,
      store,
      async (_input, ok) => {
        if (!ok) throw new Error('Mensagem segura');
        return { text: 'pronto' };
      },
      'TESTE_CONCURRENCY',
    );
    queue.start();
    try {
      await vi.waitFor(async () => expect(await finished()).toBe(0), 10_000);

      const good = await queue.enqueue(Buffer.from('a'), true);
      const bad = await queue.enqueue(Buffer.from('b'), false);
      await vi.waitFor(() => {
        expect(queue.getStatus(good)).toMatchObject({ status: 'completed', text: 'pronto' });
        expect(queue.getStatus(bad)).toMatchObject({ status: 'failed', errorMessage: 'Mensagem segura' });
      }, 10_000);
      await vi.waitFor(async () => {
        expect(await inspector.getJob(good)).toBeUndefined();
        expect(await inspector.getJob(bad)).toBeUndefined();
      }, 10_000);
    } finally {
      await queue.stop();
    }
  }, 40_000);

  it('never throws when the cleanup fails', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    const clean = vi.fn().mockRejectedValue(new Error('sem conexão'));
    await expect(dropFinishedJobs({ name: 'x', clean }, new Logger('teste'))).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('sem conexão'));
    warn.mockRestore();
  });
});
