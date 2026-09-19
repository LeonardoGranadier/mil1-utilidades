import type { OcrResult } from '../types/ocr';
import { apiPostFile } from './api';

export function extractTextFromImage(file: File): Promise<OcrResult> {
  return apiPostFile<OcrResult>('/images/ocr', file);
}
