import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { VideoSignatureValidator } from '../../common/validators/video-signature.validator.js';

// Ponto de partida (SKILL.md §95) — vídeos são bem maiores que imagens/PDFs.
// memoryStorage ainda é aceitável nesse tamanho; se uploads maiores viraram
// necessidade real, reavaliar para armazenamento em disco/streaming.
export const MAX_VIDEO_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MB

export const videoMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_VIDEO_UPLOAD_BYTES, files: 1 },
};

export function createVideoParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_VIDEO_UPLOAD_BYTES }), new VideoSignatureValidator({})],
  });
}
