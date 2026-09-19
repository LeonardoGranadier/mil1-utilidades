import { apiPostFileForBlob } from './api';

export function extractAudioFromVideo(file: File): Promise<Blob> {
  return apiPostFileForBlob('/media/extract-audio', 'file', file);
}
