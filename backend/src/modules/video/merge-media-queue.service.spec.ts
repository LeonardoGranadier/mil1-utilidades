import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HeavyJobStore } from '../../common/queue/heavy-job-store.service.js';
import { MergeMediaQueueService } from './merge-media-queue.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav'));
const SPEECH_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/speech-sample.wav'));

function waitForTerminalStatus(queue: MergeMediaQueueService, jobId: string, timeoutMs = 30_000) {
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

// Precisa de um Redis real acessível em REDIS_URL — mesmo padrão do resto
// do projeto (ADR-019/ADR-020). Único teste que exercita de ponta a ponta
// o `HeavyMultiFileJobQueue` novo (ADR-033) — as outras 7 ferramentas
// novas reaproveitam o `HeavyFileJobQueue` já testado por 8+ specs
// existentes, então não repetimos a mesma cobertura aqui.
describe('MergeMediaQueueService', () => {
  let queue: MergeMediaQueueService;

  beforeAll(() => {
    queue = new MergeMediaQueueService(new HeavyJobStore());
    queue.onModuleInit();
  });

  afterAll(async () => {
    await queue.onModuleDestroy();
  });

  it('merges 2 real audio files end-to-end (queued -> processing -> completed)', async () => {
    const jobId = await queue.enqueue([SAMPLE_AUDIO, SPEECH_AUDIO]);
    expect(queue.getStatus(jobId)?.status).toBe('queued');

    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.contentType).toBe('audio/mpeg');
    expect(record.filename).toBe('unido.mp3');
    expect(record.resultPath).toBeDefined();
  }, 40_000);

  it('marks the job as failed with a safe message when files are mixed audio/video', async () => {
    const fakeVideo = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftyp', 'ascii'), Buffer.alloc(4)]);

    const jobId = await queue.enqueue([SAMPLE_AUDIO, fakeVideo]);
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('failed');
    expect(record.errorMessage).toBe('Todos os arquivos precisam ser do mesmo tipo (só áudios, ou só vídeos) para serem juntados.');
  }, 40_000);
});
