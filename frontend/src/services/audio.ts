import { apiPostFileForBlob, apiPostFileForJson } from './api';

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

export interface TranscriptionResult {
  text: string;
}

export function convertAudio(file: File, format: AudioTargetFormat): Promise<Blob> {
  return apiPostFileForBlob('/audio/convert', 'file', file, { format });
}

export function transcribeAudio(file: File, language?: string): Promise<TranscriptionResult> {
  return apiPostFileForJson('/audio/transcribe', 'file', file, language ? { language } : {});
}
