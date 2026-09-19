import { apiPostFileForBlob, apiPostFilesForBlob } from './api';

export function mergePdfs(files: File[]): Promise<Blob> {
  return apiPostFilesForBlob('/pdf/merge', 'files', files);
}

export function selectPdfPages(file: File, pages: string): Promise<Blob> {
  return apiPostFileForBlob('/pdf/select-pages', 'file', file, { pages });
}

export function imageToPdf(file: File): Promise<Blob> {
  return apiPostFileForBlob('/pdf/from-image', 'file', file);
}
