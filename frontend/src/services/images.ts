import { apiGet, apiGetForBlob, apiPostFileForJson } from './api';
import type { EnqueuedJob, JobStatusLike } from '../types/job';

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

export type HeicTargetFormat = 'jpeg' | 'png';

// Fila BullMQ (ADR-020/ADR-027) — resultado é arquivo (como pdf/to-image),
// precisa do endpoint de resultado separado.
export function enqueueHeicToImage(file: File, format: HeicTargetFormat): Promise<EnqueuedJob> {
  return apiPostFileForJson('/images/heic-to-image', 'file', file, { format });
}

export function getHeicToImageJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/images/heic-to-image/${jobId}`);
}

export function getHeicToImageResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/images/heic-to-image/${jobId}/result`);
}
