import { apiPostFileForBlob } from './api';

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

export function convertAudio(file: File, format: AudioTargetFormat): Promise<Blob> {
  return apiPostFileForBlob('/audio/convert', 'file', file, { format });
}
