import { apiGet, apiPostFileForBlob, apiPostFileForJson } from './api';

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

export interface EnqueuedTranscriptionJob {
  jobId: string;
}

export interface TranscriptionJobStatus {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  text?: string;
  message?: string;
}

export function convertAudio(file: File, format: AudioTargetFormat): Promise<Blob> {
  return apiPostFileForBlob('/audio/convert', 'file', file, { format });
}

// Enfileira a transcrição (fila BullMQ, ADR-019) — retorna na hora com um
// jobId; o resultado só fica pronto depois, consultado via getTranscriptionJobStatus.
export function enqueueTranscription(file: File, language?: string): Promise<EnqueuedTranscriptionJob> {
  return apiPostFileForJson('/audio/transcribe', 'file', file, language ? { language } : {});
}

export function getTranscriptionJobStatus(jobId: string): Promise<TranscriptionJobStatus> {
  return apiGet(`/audio/transcribe/${jobId}`);
}
