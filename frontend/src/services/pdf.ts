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

// Word, planilha e apresentação → PDF (ADR-085/086) — mesma fila assíncrona;
// a conversão roda no Gotenberg (LibreOffice), serviço separado na rede
// privada do servidor. Uma rota por ferramenta: cada uma aceita só a sua
// família de arquivo.
export type OfficeToPdfKind = 'word' | 'spreadsheet' | 'presentation';

const OFFICE_ROUTE: Record<OfficeToPdfKind, string> = {
  word: '/pdf/from-word',
  spreadsheet: '/pdf/from-spreadsheet',
  presentation: '/pdf/from-presentation',
};

export function enqueueOfficeToPdf(kind: OfficeToPdfKind, file: File, options: { landscape?: boolean } = {}): Promise<EnqueuedJob> {
  // Só a planilha tem a opção, e só é enviada quando marcada.
  const fields: Record<string, string> = kind === 'spreadsheet' && options.landscape ? { landscape: 'true' } : {};
  return apiPostFileForJson(OFFICE_ROUTE[kind], 'file', file, fields);
}

export function getOfficeToPdfJobStatus(kind: OfficeToPdfKind, jobId: string): Promise<JobStatusLike> {
  return apiGet(`${OFFICE_ROUTE[kind]}/${jobId}`);
}

export function getOfficeToPdfResult(kind: OfficeToPdfKind, jobId: string): Promise<Blob> {
  return apiGetForBlob(`${OFFICE_ROUTE[kind]}/${jobId}/result`);
}

// PDF → Word (ADR-093) — fila assíncrona; a conversão roda no serviço
// mil1-pdf-para-word (rede privada do servidor). Quando o PDF é escaneado,
// o status traz `note` explicando que o Word saiu por OCR.
export interface PdfToWordJobStatus extends JobStatusLike {
  note?: string;
}

export function enqueuePdfToWord(file: File): Promise<EnqueuedJob> {
  return apiPostFileForJson('/pdf/to-word', 'file', file);
}

export function getPdfToWordJobStatus(jobId: string): Promise<PdfToWordJobStatus> {
  return apiGet(`/pdf/to-word/${jobId}`);
}

export function getPdfToWordResult(jobId: string): Promise<Blob> {
  return apiGetForBlob(`/pdf/to-word/${jobId}/result`);
}
