import { apiGet, apiGetForBlob, apiPostFileForJson } from './api';
import type { EnqueuedJob, JobStatusLike } from '../types/job';

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

export interface EnqueuedTranscriptionJob {
  jobId: string;
}

export interface TranscriptionJobStatus {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  text?: string;
  message?: string;
}

// Enfileira a conversão (fila BullMQ, ADR-020) — mesmo padrão de
// enqueueTranscription: retorna na hora com um jobId.
export function enqueueAudioConvert(file: File, format: AudioTargetFormat): Promise<EnqueuedJob> {
  return apiPostFileForJson('/audio/convert', 'file', file, { format });
}

export function getAudioConvertJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/audio/convert/${jobId}`);
}

export function getAudioConvertResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/audio/convert/${jobId}/result`);
}

// Mesmo limite do backend (`MAX_TRANSCRIPTION_UPLOAD_BYTES`, ADR-078): a
// API da OpenAI usada em produção recusa acima de 25 MB. Checado no
// formulário antes de enviar, pra não subir o arquivo à toa.
export const MAX_TRANSCRIPTION_FILE_BYTES = 25 * 1024 * 1024;
export const TRANSCRIPTION_TOO_LARGE_MESSAGE =
  'O áudio passa de 25 MB, o limite da transcrição. Corte em partes menores ou converta para MP3 antes de enviar.';

// Enfileira a transcrição (fila BullMQ, ADR-019) — retorna na hora com um
// jobId; o resultado só fica pronto depois, consultado via getTranscriptionJobStatus.
export function enqueueTranscription(file: File, language?: string): Promise<EnqueuedTranscriptionJob> {
  return apiPostFileForJson('/audio/transcribe', 'file', file, language ? { language } : {});
}

export function getTranscriptionJobStatus(jobId: string): Promise<TranscriptionJobStatus> {
  return apiGet(`/audio/transcribe/${jobId}`);
}

// Gera legenda .srt (ADR-033) — mesmo DTO/fluxo da transcrição, só muda o
// formato do texto devolvido (com timestamps, não frase corrida).
export function enqueueSubtitle(file: File, language?: string): Promise<EnqueuedTranscriptionJob> {
  return apiPostFileForJson('/audio/subtitle', 'file', file, language ? { language } : {});
}

export function getSubtitleJobStatus(jobId: string): Promise<TranscriptionJobStatus> {
  return apiGet(`/audio/subtitle/${jobId}`);
}

export function enqueueNormalize(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/audio/normalize', 'file', file);
}

export function getNormalizeJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/audio/normalize/${jobId}`);
}

export function getNormalizeResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/audio/normalize/${jobId}/result`);
}
