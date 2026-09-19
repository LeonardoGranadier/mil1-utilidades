import { apiGet, apiPostFileForJson } from './api';
import type { EnqueuedJob } from '../types/job';

export interface OcrJobStatus {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  text?: string;
  message?: string;
}

// Fila BullMQ (ADR-020) — resultado é texto (como a transcrição de áudio),
// cabe direto na resposta de status, sem endpoint de resultado separado.
export function enqueueOcr(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/images/ocr', 'file', file);
}

export function getOcrJobStatus(jobId: string): Promise<OcrJobStatus> {
  return apiGet(`/images/ocr/${jobId}`);
}
