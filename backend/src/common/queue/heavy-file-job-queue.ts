import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { type Job, Queue, Worker } from 'bullmq';
import { DROP_WHEN_FINISHED, dropFinishedJobs } from './finished-jobs.js';
import { HeavyJobStore } from './heavy-job-store.service.js';
import { redisConnectionOptions } from './redis-connection.js';

export interface FileJobResult {
  buffer: Buffer;
  contentType: string;
  filename: string;
  /** Aviso para mostrar junto do resultado (ex.: PDF → Word feito por OCR,
   * ADR-093). Vai no status do job, não no arquivo. */
  note?: string;
}

export interface TextJobResult {
  text: string;
}

export type HeavyJobResult = FileJobResult | TextJobResult;

function isTextResult(result: HeavyJobResult): result is TextJobResult {
  return 'text' in result;
}

interface JobData<TExtra> {
  inputPath: string;
  extra: TExtra;
}

/**
 * Base reaproveitável para os 6 workers de fila que generalizam o piloto de
 * transcrição (ADR-019) para os outros endpoints `@HeavyJob()` (ADR-020).
 * Fila (Queue) e processador (Worker) no mesmo processo Nest, sem deploy
 * separado — mesmo padrão. Diferente do piloto (resultado sempre texto),
 * aqui o processador pode devolver um arquivo binário — guardado em disco
 * (`os.tmpdir()`), não em memória, porque alguns resultados (vídeo) podem
 * chegar a ~300MB.
 *
 * Não é um `@Injectable()` do Nest — é instanciada e iniciada por um
 * wrapper próprio de cada endpoint (ex.: `PdfCompressQueueService`), que aí
 * sim é injetável, pra cada fila poder ter seu próprio nome, processador e
 * variável de concorrência.
 */
export class HeavyFileJobQueue<TExtra = undefined> {
  private readonly logger: Logger;
  private queue!: Queue<JobData<TExtra>>;
  private worker!: Worker<JobData<TExtra>>;

  constructor(
    private readonly queueName: string,
    private readonly jobStore: HeavyJobStore,
    private readonly processFn: (inputBuffer: Buffer, extra: TExtra) => Promise<HeavyJobResult>,
    private readonly concurrencyEnvVar: string,
    private readonly defaultConcurrency = 3,
  ) {
    this.logger = new Logger(`HeavyFileJobQueue:${queueName}`);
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
        // O processador já lança uma mensagem segura para o usuário (mesmo
        // padrão do resto do projeto) — reaproveitada aqui, não duplicada.
        this.jobStore.markFailed(job.id, error instanceof Error ? error.message : 'Não foi possível processar.');
      }
      this.logger.error(`Job falhou (${this.queueName}, ${job?.id})`, error instanceof Error ? error.stack : String(error));
    });
  }

  async stop(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(inputBuffer: Buffer, extra: TExtra): Promise<string> {
    const jobId = randomUUID();
    const inputPath = path.join(tmpdir(), `heavy-job-input-${jobId}`);
    await writeFile(inputPath, inputBuffer);

    this.jobStore.create(jobId);
    await this.queue.add('process', { inputPath, extra }, { jobId });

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
      const inputBuffer = await readFile(job.data.inputPath);
      const result = await this.processFn(inputBuffer, job.data.extra);

      if (isTextResult(result)) {
        this.jobStore.markCompletedWithText(job.id, result.text);
      } else {
        const resultPath = path.join(tmpdir(), `heavy-job-result-${job.id}`);
        await writeFile(resultPath, result.buffer);
        this.jobStore.markCompletedWithFile(job.id, resultPath, result.contentType, result.filename, result.note);
      }
    } finally {
      await unlink(job.data.inputPath).catch(() => {
        // Já pode ter sido removido, ou nunca ter sido criado.
      });
    }
  }
}
