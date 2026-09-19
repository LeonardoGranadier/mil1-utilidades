import { Injectable } from '@nestjs/common';

export type TranscriptionJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface TranscriptionJobRecord {
  status: TranscriptionJobStatus;
  text?: string;
  errorMessage?: string;
}

// Ponto de partida (SKILL.md §95): tempo suficiente para o cliente buscar o
// resultado depois que o job termina, sem acumular jobs antigos em memória
// para sempre.
const RESULT_TTL_MS = 10 * 60 * 1000;

/**
 * Guarda o status/resultado de jobs de transcrição em memória, no mesmo
 * processo (ADR-019) — decisão explícita para este piloto: sem
 * armazenamento externo (Redis não é feito para guardar o texto/resultado
 * final, só a fila em si). Não sobrevive a um restart do processo nem
 * escala para múltiplas instâncias — aceitável por agora, mesma lógica já
 * aceita para o limitador de concorrência (ADR-013).
 */
@Injectable()
export class TranscriptionJobStore {
  private readonly jobs = new Map<string, TranscriptionJobRecord>();

  create(jobId: string): void {
    this.jobs.set(jobId, { status: 'queued' });
    this.scheduleEviction(jobId);
  }

  markProcessing(jobId: string): void {
    this.update(jobId, { status: 'processing' });
  }

  markCompleted(jobId: string, text: string): void {
    this.update(jobId, { status: 'completed', text });
  }

  markFailed(jobId: string, errorMessage: string): void {
    this.update(jobId, { status: 'failed', errorMessage });
  }

  get(jobId: string): TranscriptionJobRecord | undefined {
    return this.jobs.get(jobId);
  }

  private update(jobId: string, patch: Partial<TranscriptionJobRecord>): void {
    const existing = this.jobs.get(jobId);
    if (!existing) {
      return;
    }
    this.jobs.set(jobId, { ...existing, ...patch });
  }

  private scheduleEviction(jobId: string): void {
    const timer = setTimeout(() => this.jobs.delete(jobId), RESULT_TTL_MS);
    // Não impede o processo (ou o runner de testes) de encerrar sozinho.
    timer.unref();
  }
}
