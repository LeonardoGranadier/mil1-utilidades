import { MaxFileSizeValidator, ParseFilePipe } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { memoryStorage } from 'multer';
import { AudioSignatureValidator } from '../../common/validators/audio-signature.validator.js';

// Ponto de partida (SKILL.md §95). Áudio é bem menor que vídeo.
export const MAX_AUDIO_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

export const audioMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_AUDIO_UPLOAD_BYTES, files: 1 },
};

export function createAudioParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_AUDIO_UPLOAD_BYTES }), new AudioSignatureValidator({})],
  });
}
