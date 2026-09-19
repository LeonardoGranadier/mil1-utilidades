import { apiGet, apiGetForBlob, apiPostFileForBlob, apiPostFileForJson, apiPostFilesForBlob } from './api';
import type { EnqueuedJob, JobStatusLike } from '../types/job';

export function mergePdfs(files: File[]): Promise<Blob> {
  return apiPostFilesForBlob('/pdf/merge', 'files', files);
}

export function selectPdfPages(file: File, pages: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/select-pages', 'file', file, { pages });
}

export function splitPdf(file: File, groups: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/split', 'file', file, { groups });
}

export function imageToPdf(file: File): Promise<Blob> {
  return apiPostFileForBlob('/pdf/from-image', 'file', file);
}

// Fila BullMQ (ADR-020) — pdf/to-image e pdf/compress, diferente dos outros
// endpoints de PDF acima (que continuam síncronos, sem processo filho pesado).
export function enqueuePdfToImage(file: File, page: string): Promise<EnqueuedJob> {
  return apiPostFileForJson('/pdf/to-image', 'file', file, { page });
}

export function getPdfToImageJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/pdf/to-image/${jobId}`);
}

export function getPdfToImageResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/pdf/to-image/${jobId}/result`);
}

export type PdfCompressionQuality = 'screen' | 'ebook' | 'printer';

export function enqueuePdfCompress(file: File, quality: PdfCompressionQuality): Promise<EnqueuedJob> {
  return apiPostFileForJson('/pdf/compress', 'file', file, { quality });
}

export function getPdfCompressJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/pdf/compress/${jobId}`);
}

export function getPdfCompressResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/pdf/compress/${jobId}/result`);
}
