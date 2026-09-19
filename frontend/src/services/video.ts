import { apiPostFileForBlob } from './api';

export function extractAudioFromVideo(file: File): Promise<Blob> {
  return apiPostFileForBlob('/media/extract-audio', 'file', file);
}

export type VideoTargetFormat = 'mp4' | 'webm';
export type VideoQuality = 'low' | 'medium' | 'high';

export function convertVideo(file: File, format: VideoTargetFormat, quality: VideoQuality): Promise<Blob> {
  return apiPostFileForBlob('/media/convert-video', 'file', file, { format, quality });
}
