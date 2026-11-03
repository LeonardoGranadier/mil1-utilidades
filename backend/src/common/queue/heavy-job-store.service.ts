import { unlink } from 'node:fs/promises';
import { Injectable } from '@nestjs/common';

export type HeavyJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface HeavyJobRecord {
  status: HeavyJobStatus;
  text?: string;
  resultPath?: string;
  contentType?: string;
  filename?: string;
  note?: string;
  errorMessage?: string;
}

// Ponto de partida (SKILL.md §95), mesmo valor do piloto de transcrição (ADR-019).
const RESULT_TTL_MS = 10 * 60 * 1000;

/**
 * Generalização do `TranscriptionJobStore` (ADR-019) para os outros 6
 * endpoints marcados `@HeavyJob()` (ADR-020) — usado por um `HeavyFileJobQueue`
 * por endpoint, todos compartilhando esta mesma store (jobId é um UUID, sem
 * risco de colisão entre tipos diferentes de job).
 *
 * Diferente do piloto (resultado sempre texto pequeno, cabia em memória),
 * aqui o resultado pode ser um arquivo binário grande (vídeo até ~300MB) —
 * por isso `resultPath` é um caminho em disco, não um Buffer guardado no
 * Map. Ao expirar o TTL, o arquivo de resultado também é apagado, não só o
 * registro em memória.
 */
@Injectable()
export class HeavyJobStore {
  private readonly jobs = new Map<string, HeavyJobRecord>();

  create(jobId: string): void {
    this.jobs.set(jobId, { status: 'queued' });
    this.scheduleEviction(jobId);
  }

  markProcessing(jobId: string): void {
    this.update(jobId, { status: 'processing' });
  }

  markCompletedWithText(jobId: string, text: string): void {
    this.update(jobId, { status: 'completed', text });
  }

  markCompletedWithFile(jobId: string, resultPath: string, contentType: string, filename: string, note?: string): void {
    this.update(jobId, { status: 'completed', resultPath, contentType, filename, note });
  }

  markFailed(jobId: string, errorMessage: string): void {
    this.update(jobId, { status: 'failed', errorMessage });
  }

  get(jobId: string): HeavyJobRecord | undefined {
    return this.jobs.get(jobId);
  }

  private update(jobId: string, patch: Partial<HeavyJobRecord>): void {
    const existing = this.jobs.get(jobId);
    if (!existing) {
      return;
    }
    this.jobs.set(jobId, { ...existing, ...patch });
  }

  private scheduleEviction(jobId: string): void {
    const timer = setTimeout(() => {
      const record = this.jobs.get(jobId);
      if (record?.resultPath) {
        unlink(record.resultPath).catch(() => {
          // Já pode ter sido apagado, ou nunca criado (job falhou antes).
        });
      }
      this.jobs.delete(jobId);
    }, RESULT_TTL_MS);
    timer.unref();
  }
}
