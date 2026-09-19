import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WhisperTranscriptionService } from '../transcription/whisper-transcription.service.js';
import { TranscriptionJobStore } from './transcription-job-store.service.js';
import { TranscriptionQueueService } from './transcription-queue.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SPEECH_SAMPLE = readFileSync(path.resolve(currentDir, '../../../test/fixtures/speech-sample.wav'));

async function waitForTerminalStatus(queue: TranscriptionQueueService, jobId: string, timeoutMs = 50_000) {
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
// — mesmo padrão do projeto de testar contra o binário/serviço real (ADR-019),
// não mockar BullMQ.
describe('TranscriptionQueueService', () => {
  let queue: TranscriptionQueueService;

  beforeAll(() => {
    queue = new TranscriptionQueueService(new WhisperTranscriptionService(), new TranscriptionJobStore());
    queue.onModuleInit();
  });

  afterAll(async () => {
    await queue.onModuleDestroy();
  });

  it('processes a real transcription job end-to-end (queued -> processing -> completed)', async () => {
    const jobId = await queue.enqueue(SPEECH_SAMPLE, 'en');

    expect(queue.getStatus(jobId)?.status).toBe('queued');

    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('completed');
    expect(record.text?.toLowerCase()).toContain('wikipedia');
  }, 60_000);

  it('marks a job as failed with a safe message for corrupted audio', async () => {
    const corrupted = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.alloc(4), Buffer.from('WAVE', 'ascii'), Buffer.alloc(100, 1)]);

    const jobId = await queue.enqueue(corrupted, 'en');
    const record = await waitForTerminalStatus(queue, jobId);

    expect(record.status).toBe('failed');
    expect(record.errorMessage).toBe('Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.');
  }, 60_000);

  it('returns undefined for a job that never existed', () => {
    expect(queue.getStatus('nunca-existiu')).toBeUndefined();
  });
});
