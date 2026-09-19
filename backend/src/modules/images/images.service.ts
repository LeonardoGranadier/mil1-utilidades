import { Injectable } from '@nestjs/common';
import { detectImageType } from '../../common/validators/detect-image-type.js';
import { OcrService } from './ocr/ocr.service.js';

export interface UploadedImageInfo {
  originalName: string;
  sizeBytes: number;
  detectedType: string;
}

export interface OcrResult {
  text: string;
}

@Injectable()
export class ImagesService {
  constructor(private readonly ocrService: OcrService) {}

  describeUpload(file: Express.Multer.File): UploadedImageInfo {
    return {
      // originalname é controlado pelo usuário: só para exibição, nunca usado
      // como caminho de arquivo (SKILL.md §67). Como o arquivo nunca toca o
      // disco (memoryStorage) e não retornamos HTML, não há risco extra aqui.
      originalName: file.originalname,
      sizeBytes: file.size,
      // O ImageSignatureValidator do pipe já confirmou isto; recalculamos
      // aqui porque o pipe só expõe passa/falha, não o tipo detectado, e a
      // função é barata (poucas comparações de byte).
      detectedType: detectImageType(file.buffer) ?? 'desconhecido',
    };
  }

  async extractText(file: Express.Multer.File): Promise<OcrResult> {
    const text = await this.ocrService.extractText(file.buffer);
    return { text };
  }
}
