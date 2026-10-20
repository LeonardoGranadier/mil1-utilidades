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

// Transcrição/legenda: em produção o áudio vai para a API `whisper-1` da
// OpenAI (ADR-021), que recusa arquivos acima de 25 MB. Com o limite geral
// de 50 MB, um arquivo de 25-50 MB subia inteiro, entrava na fila e só
// então falhava com erro genérico — limite próprio pra recusar na hora
// (ADR-078). Vale também pro whisper.cpp local, pra dev e produção
// aceitarem o mesmo.
export const MAX_TRANSCRIPTION_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export const transcriptionMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_TRANSCRIPTION_UPLOAD_BYTES, files: 1 },
};

export function createTranscriptionParseFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [new MaxFileSizeValidator({ maxSize: MAX_TRANSCRIPTION_UPLOAD_BYTES }), new AudioSignatureValidator({})],
  });
}
