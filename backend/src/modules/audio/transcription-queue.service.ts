import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { type Job, Queue, Worker } from 'bullmq';
import { TranscriptionService } from '../transcription/transcription.service.js';
import { TranscriptionJobStore } from './transcription-job-store.service.js';

const QUEUE_NAME = 'audio-transcribe';

interface TranscribeJobData {
  // Caminho de arquivo, não o áudio em si (ADR-019): fila e worker rodam no
  // mesmo processo/máquina neste piloto, compartilhando o disco local —
  // evita inflar o Redis com blobs base64 de até ~50MB por job. Se algum
  // dia fila e worker rodarem em máquinas separadas, isso precisa virar
  // armazenamento compartilhado (mesmo problema do resultado — ver ADR).
  audioPath: string;
  language?: string;
}

function redisConnectionOptions() {
  const url = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');
  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    // Exigido pelo BullMQ (bloqueia comandos com timeout próprio) — sem
    // isso, a conexão emite avisos/erros de configuração inválida.
    maxRetriesPerRequest: null,
  };
}

/**
 * Fila BullMQ para transcrição de áudio (ADR-019) — piloto de fila real
 * substituindo, só para este endpoint, o padrão síncrono request/response
 * usado no resto do projeto. Fila (Queue) e processador (Worker) no mesmo
 * processo Nest (sem deploy separado de worker).
 */
@Injectable()
export class TranscriptionQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TranscriptionQueueService.name);
  private queue!: Queue<TranscribeJobData>;
  private worker!: Worker<TranscribeJobData>;

  constructor(
    private readonly transcriptionService: TranscriptionService,
    private readonly jobStore: TranscriptionJobStore,
  ) {}

  onModuleInit(): void {
    const connection = redisConnectionOptions();

    this.queue = new Queue<TranscribeJobData>(QUEUE_NAME, { connection });

    this.worker = new Worker<TranscribeJobData>(QUEUE_NAME, (job) => this.process(job), {
      connection,
      // NÃO reaproveita HEAVY_JOB_CONCURRENCY (ADR-013) — aquele valor (3)
      // assumia operações de tipos diferentes dividindo o mesmo teto. Aqui
      // são todas transcrições, e o whisper-cli já usa várias threads
      // sozinho (4 por padrão) — 2 jobs concorrentes já bastam para
      // sobrecarregar uma máquina de poucos núcleos e estourar timeout.
      // Descoberto rodando o fluxo real, não só em teoria (ver ADR-019).
      concurrency: Number(process.env.TRANSCRIPTION_QUEUE_CONCURRENCY ?? 1),
    });

    this.worker.on('failed', (job, error) => {
      if (job?.id) {
        // TranscriptionService já lança uma mensagem segura para o usuário
        // (ADR-012) — reaproveitada aqui em vez de duplicar o texto.
        this.jobStore.markFailed(job.id, error instanceof Error ? error.message : 'Não foi possível transcrever este áudio.');
      }
      this.logger.error(`Job de transcrição falhou (${job?.id})`, error instanceof Error ? error.stack : String(error));
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(audioBuffer: Buffer, language?: string): Promise<string> {
    const jobId = randomUUID();
    const audioPath = path.join(tmpdir(), `transcribe-job-${jobId}`);
    await writeFile(audioPath, audioBuffer);

    this.jobStore.create(jobId);
    await this.queue.add('transcribe', { audioPath, language }, { jobId });

    return jobId;
  }

  getStatus(jobId: string) {
    return this.jobStore.get(jobId);
  }

  private async process(job: Job<TranscribeJobData>): Promise<void> {
    if (!job.id) {
      throw new Error('Job sem id — não deveria acontecer (sempre criado com jobId explícito).');
    }

    this.jobStore.markProcessing(job.id);

    try {
      const audioBuffer = await readFile(job.data.audioPath);
      const text = await this.transcriptionService.transcribe(audioBuffer, job.data.language);
      this.jobStore.markCompleted(job.id, text);
    } finally {
      await unlink(job.data.audioPath).catch(() => {
        // Já pode ter sido removido, ou nunca ter sido criado — ok ignorar.
      });
    }
  }
}
