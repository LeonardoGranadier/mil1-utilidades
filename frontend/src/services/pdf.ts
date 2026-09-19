import { apiPostFileForBlob, apiPostFilesForBlob } from './api';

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

export function pdfToImage(file: File, page: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/to-image', 'file', file, { page });
}

export type PdfCompressionQuality = 'screen' | 'ebook' | 'printer';

export function compressPdf(file: File, quality: PdfCompressionQuality): Promise<Blob> {
  return apiPostFileForBlob('/pdf/compress', 'file', file, { quality });
}
