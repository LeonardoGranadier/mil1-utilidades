import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { type Job, Queue, Worker } from 'bullmq';
import { DROP_WHEN_FINISHED, dropFinishedJobs } from './finished-jobs.js';
import { HeavyJobStore } from './heavy-job-store.service.js';
import { redisConnectionOptions } from './redis-connection.js';
import type { FileJobResult } from './heavy-file-job-queue.js';

interface JobData<TExtra> {
  inputPaths: string[];
  extra: TExtra;
}

/**
 * Irmã do `HeavyFileJobQueue` (ADR-020) para operações que recebem **vários**
 * arquivos de entrada — hoje só "juntar áudios/vídeos" (ADR-033). O
 * `HeavyFileJobQueue` original assume exatamente 1 arquivo de entrada
 * (`inputPath`, singular); criar uma classe nova em vez de generalizar a
 * existente evita arriscar o comportamento já testado das outras 8 filas
 * que dependem dela — o "N=1" continua sendo a `HeavyFileJobQueue` de
 * sempre, sem virar um caso especial desta aqui.
 */
export class HeavyMultiFileJobQueue<TExtra = undefined> {
  private readonly logger: Logger;
  private queue!: Queue<JobData<TExtra>>;
  private worker!: Worker<JobData<TExtra>>;

  constructor(
    private readonly queueName: string,
    private readonly jobStore: HeavyJobStore,
    private readonly processFn: (inputBuffers: Buffer[], extra: TExtra) => Promise<FileJobResult>,
    private readonly concurrencyEnvVar: string,
    private readonly defaultConcurrency = 3,
  ) {
    this.logger = new Logger(`HeavyMultiFileJobQueue:${queueName}`);
  }

  start(): void {
    const connection = redisConnectionOptions();

    this.queue = new Queue<JobData<TExtra>>(this.queueName, { connection, defaultJobOptions: DROP_WHEN_FINISHED });
    void dropFinishedJobs(this.queue, this.logger);

    this.worker = new Worker<JobData<TExtra>>(this.queueName, (job) => this.processJob(job), {
      connection,
      concurrency: Number(process.env[this.concurrencyEnvVar] ?? this.defaultConcurrency),
    });

    this.worker.on('failed', (job, error) => {
      if (job?.id) {
        this.jobStore.markFailed(job.id, error instanceof Error ? error.message : 'Não foi possível processar.');
      }
      this.logger.error(`Job falhou (${this.queueName}, ${job?.id})`, error instanceof Error ? error.stack : String(error));
    });
  }

  async stop(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(inputBuffers: Buffer[], extra: TExtra): Promise<string> {
    const jobId = randomUUID();
    const inputPaths = await Promise.all(
      inputBuffers.map(async (buffer, index) => {
        const inputPath = path.join(tmpdir(), `heavy-multi-job-input-${jobId}-${index}`);
        await writeFile(inputPath, buffer);
        return inputPath;
      }),
    );

    this.jobStore.create(jobId);
    await this.queue.add('process', { inputPaths, extra }, { jobId });

    return jobId;
  }

  getStatus(jobId: string) {
    return this.jobStore.get(jobId);
  }

  private async processJob(job: Job<JobData<TExtra>>): Promise<void> {
    if (!job.id) {
      throw new Error('Job sem id — não deveria acontecer (sempre criado com jobId explícito).');
    }

    this.jobStore.markProcessing(job.id);

    try {
      const inputBuffers = await Promise.all(job.data.inputPaths.map((inputPath) => readFile(inputPath)));
      const result = await this.processFn(inputBuffers, job.data.extra);

      const resultPath = path.join(tmpdir(), `heavy-job-result-${job.id}`);
      await writeFile(resultPath, result.buffer);
      this.jobStore.markCompletedWithFile(job.id, resultPath, result.contentType, result.filename);
    } finally {
      await Promise.all(
        job.data.inputPaths.map((inputPath) =>
          unlink(inputPath).catch(() => {
            // Já pode ter sido removido, ou nunca ter sido criado.
          }),
        ),
      );
    }
  }
}
