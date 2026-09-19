import { Injectable } from '@nestjs/common';
import { detectImageType } from '../../common/validators/detect-image-type.js';

export interface UploadedImageInfo {
  originalName: string;
  sizeBytes: number;
  detectedType: string;
}

@Injectable()
export class ImagesService {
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
}
