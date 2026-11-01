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

export function rotatePdf(file: File, angle: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/rotate', 'file', file, { angle });
}

export function watermarkPdf(file: File, text: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/watermark', 'file', file, { text });
}

export function addPdfPageNumbers(file: File): Promise<Blob> {
  return apiPostFileForBlob('/pdf/page-numbers', 'file', file);
}

export function protectPdf(file: File, password: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/protect', 'file', file, { password });
}

export function unlockPdf(file: File, password: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/unlock', 'file', file, { password });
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

// Word/ODF → PDF (ADR-085) — mesma fila assíncrona; a conversão roda no
// Gotenberg (LibreOffice), serviço separado na rede privada do servidor.
export function enqueueWordToPdf(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/pdf/from-word', 'file', file);
}

export function getWordToPdfJobStatus(jobId: string): Promise<JobStatusLike> {
  return apiGet(`/pdf/from-word/${jobId}`);
}

export function getWordToPdfResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/pdf/from-word/${jobId}/result`);
}
