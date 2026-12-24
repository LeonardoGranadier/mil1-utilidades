import { apiGet, apiGetForBlob, apiPostFileForJson, apiPostFilesForJson, apiPostFormForJson } from './api';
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

// Corta áudio OU vídeo (ADR-033) — mesmo endpoint aceita os dois, o tipo é
// detectado pelo conteúdo real do arquivo no backend.
export function enqueueTrim(file: File, start: string, end: string): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/trim', 'file', file, { start, end });
}

export function getTrimJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/trim/${jobId}`);
}

export function getTrimResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/trim/${jobId}/result`);
}

// Junta 2+ áudios ou vídeos (ADR-033) — assíncrono (diferente de "Juntar
// PDFs", que é síncrono), por isso usa apiPostFilesForJson, não
// apiPostFilesForBlob.
export function enqueueMerge(files: File[]): Promise<EnqueuedJob> {
  return apiPostFilesForJson('/media/merge', 'files', files);
}

export function getMergeJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/merge/${jobId}`);
}

export function getMergeResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/merge/${jobId}/result`);
}

export function enqueueToGif(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/to-gif', 'file', file);
}

export function getToGifJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/to-gif/${jobId}`);
}

export function getToGifResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/to-gif/${jobId}/result`);
}

export function enqueueExtractFrame(file: File, timestamp: string): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/extract-frame', 'file', file, { timestamp });
}

export function getExtractFrameJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/extract-frame/${jobId}`);
}

export function getExtractFrameResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/extract-frame/${jobId}/result`);
}

export function enqueueMute(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/mute', 'file', file);
}

export function getMuteJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/mute/${jobId}`);
}

export function getMuteResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/mute/${jobId}/result`);
}

// Acelera/desacelera áudio OU vídeo (ADR-033) — fator entre 0.5 e 2.0.
export function enqueueSpeed(file: File, factor: string): Promise<EnqueuedJob> {
  return apiPostFileForJson('/media/speed', 'file', file, { factor });
}

export function getSpeedJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/speed/${jobId}`);
}

export function getSpeedResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/speed/${jobId}/result`);
}

// Imagem + áudio viram um MP4 curto para a figurinha com som (ADR-099).
export function enqueueSoundSticker(image: File, audio: File, start: number, duration: number): Promise<EnqueuedJob> {
  const formData = new FormData();
  formData.append('image', image);
  formData.append('audio', audio);
  formData.append('start', String(start));
  formData.append('duration', String(duration));
  return apiPostFormForJson('/media/sound-sticker', formData);
}

export function getSoundStickerJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/media/sound-sticker/${jobId}`);
}

export function getSoundStickerResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/media/sound-sticker/${jobId}/result`);
}
