import { apiGet, apiGetForBlob, apiPostFileForJson } from './api';
import type { EnqueuedJob, JobStatusLike } from '../types/job';

// Fila BullMQ (ADR-020) — mesmo padrão do resto do projeto: enfileira,
// consulta status, busca resultado.
export function enqueueExtractAudioFromVideo(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/extract-audio', 'file', file);
}

export function getExtractAudioJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/extract-audio/${jobId}`);
}

export function getExtractAudioResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/extract-audio/${jobId}/result`);
}

export type VideoTargetFormat = 'mp4' | 'webm';
export type VideoQuality = 'low' | 'medium' | 'high';

export function enqueueConvertVideo(file: File, format: VideoTargetFormat, quality: VideoQuality): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/convert-video', 'file', file, { format, quality });
}

export function getConvertVideoJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/convert-video/${jobId}`);
}

export function getConvertVideoResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/convert-video/${jobId}/result`);
}
