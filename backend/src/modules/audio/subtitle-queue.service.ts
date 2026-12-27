import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { type Job, Queue, Worker } from 'bullmq';
import { DROP_WHEN_FINISHED, dropFinishedJobs } from '../../common/queue/finished-jobs.js';
import { redisConnectionOptions } from '../../common/queue/redis-connection.js';
import { TranscriptionService } from '../transcription/transcription.service.js';
import { TranscriptionJobStore } from './transcription-job-store.service.js';

const QUEUE_NAME = 'audio-subtitle';

interface SubtitleJobData {
  audioPath: string;
  language?: string;
}

/**
 * Gera legenda .srt a partir de um áudio (ADR-033) — extensão direta da
 * transcrição já existente (ADR-019), mesma estrutura de fila que
 * `TranscriptionQueueService`, reaproveitando a mesma `TranscriptionJobStore`
 * (o resultado continua sendo texto — o conteúdo do .srt — não um arquivo
 * binário, então não precisa do `HeavyFileJobQueue`).
 */
@Injectable()
export class SubtitleQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SubtitleQueueService.name);
  private queue!: Queue<SubtitleJobData>;
  private worker!: Worker<SubtitleJobData>;

  constructor(
    private readonly transcriptionService: TranscriptionService,
    private readonly jobStore: TranscriptionJobStore,
  ) {}

  onModuleInit(): void {
    const connection = redisConnectionOptions();

    this.queue = new Queue<SubtitleJobData>(QUEUE_NAME, { connection, defaultJobOptions: DROP_WHEN_FINISHED });
    void dropFinishedJobs(this.queue, this.logger);

    this.worker = new Worker<SubtitleJobData>(QUEUE_NAME, (job) => this.process(job), {
      connection,
      // Mesma nota do ADR-019 pra TRANSCRIPTION_QUEUE_CONCURRENCY: whisper-cli
      // já usa várias threads sozinho, concorrência própria em vez de
      // reaproveitar um valor genérico.
      concurrency: Number(process.env.SUBTITLE_QUEUE_CONCURRENCY ?? 1),
    });

    this.worker.on('failed', (job, error) => {
      if (job?.id) {
        this.jobStore.markFailed(job.id, error instanceof Error ? error.message : 'Não foi possível gerar a legenda.');
      }
      this.logger.error(`Job de legenda falhou (${job?.id})`, error instanceof Error ? error.stack : String(error));
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(audioBuffer: Buffer, language?: string): Promise<string> {
    const jobId = randomUUID();
    const audioPath = path.join(tmpdir(), `subtitle-job-${jobId}`);
    await writeFile(audioPath, audioBuffer);

    this.jobStore.create(jobId);
    await this.queue.add('subtitle', { audioPath, language }, { jobId });

    return jobId;
  }

  getStatus(jobId: string) {
    return this.jobStore.get(jobId);
  }

  private async process(job: Job<SubtitleJobData>): Promise<void> {
    if (!job.id) {
      throw new Error('Job sem id — não deveria acontecer (sempre criado com jobId explícito).');
    }

    this.jobStore.markProcessing(job.id);

    try {
      const audioBuffer = await readFile(job.data.audioPath);
      const srt = await this.transcriptionService.transcribeToSrt(audioBuffer, job.data.language);
      this.jobStore.markCompleted(job.id, srt);
    } finally {
      await unlink(job.data.audioPath).catch(() => {
        // Já pode ter sido removido, ou nunca ter sido criado — ok ignorar.
      });
    }
  }
}
