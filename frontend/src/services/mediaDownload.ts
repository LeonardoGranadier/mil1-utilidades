import type { EnqueuedJob, JobStatusLike } from '../types/job';
import { apiGet, apiPost } from './api';

// Download por link (ADR-070/071): o backend repassa ao media-api, serviço
// separado que aceita qualquer site; se o site bloquear, o download falha.
export type MediaDownloadType = 'video' | 'audio';

export interface MediaInfo {
  title: string | null;
  uploader: string | null;
  duration: number | null;
  thumbnail: string | null;
  // Resoluções reais do vídeo (altura em pixels, até 1080).
  availableHeights: number[];
  // Link direto (.mp4) costuma vir sem resolução: ainda é vídeo, baixado no original.
  hasVideo: boolean;
}

export interface MediaDownloadStatus extends JobStatusLike {
  progress?: number;
}

export function getMediaDownloadInfo(url: string): Promise<MediaInfo> {
  return apiPost('/media/download-url/info', { url });
}

// quality: altura exata (uma de `availableHeights`); omitida no áudio.
export function enqueueMediaDownload(url: string, mediaType: MediaDownloadType, quality?: number): Promise<EnqueuedJob> {
  return apiPost('/media/download-url', quality ? { url, mediaType, quality: String(quality) } : { url, mediaType });
}

export function getMediaDownloadStatus(jobId: string): Promise<MediaDownloadStatus> {
  return apiGet(`/media/download-url/${jobId}`);
}

// Link direto, não fetch + Blob: o arquivo pode ter até 500MB. Navegando
// até ele, o navegador grava direto em disco e lê o nome do arquivo do
// Content-Disposition sozinho (sem precisar de CORS) — ADR-070.
export function buildMediaDownloadResultUrl(jobId: string): string {
  return `${import.meta.env.VITE_API_URL}/media/download-url/${jobId}/result`;
}
