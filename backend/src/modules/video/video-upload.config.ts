import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { MediaSignatureValidator } from '../../common/validators/media-signature.validator.js';
import { MAX_AUDIO_UPLOAD_BYTES } from '../audio/audio-upload.config.js';
import { VideoSignatureValidator } from '../../common/validators/video-signature.validator.js';

// Ponto de partida (SKILL.md §95) — vídeos são bem maiores que imagens/PDFs.
// memoryStorage ainda é aceitável nesse tamanho; se uploads maiores viraram
// necessidade real, reavaliar para armazenamento em disco/streaming.
export const MAX_VIDEO_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MB

export const videoMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_VIDEO_UPLOAD_BYTES, files: 1 },
};

// Mesmo limite de tamanho do vídeo (cobre os dois casos com folga — áudio
// sozinho é bem menor) — usado pelas ferramentas que aceitam áudio OU
// vídeo (cortar, ajustar velocidade, juntar — ADR-033).
export const mediaMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_VIDEO_UPLOAD_BYTES, files: 1 },
};

export const MAX_MERGE_MEDIA_FILES = 10;

export const mergeMediaMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_VIDEO_UPLOAD_BYTES, files: MAX_MERGE_MEDIA_FILES },
};

// Figurinha com som (ADR-099): uma imagem e um áudio. O Multer só aceita um
// limite para os dois; o da imagem, menor, é conferido no controller.
export const soundStickerMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_AUDIO_UPLOAD_BYTES, files: 2 },
};

export function createVideoParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_VIDEO_UPLOAD_BYTES }), new VideoSignatureValidator({})],
  });
}

export function createMediaParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_VIDEO_UPLOAD_BYTES }), new MediaSignatureValidator({})],
  });
}
