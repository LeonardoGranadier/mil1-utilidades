import { MAX_AUDIO_UPLOAD_BYTES, MAX_TRANSCRIPTION_UPLOAD_BYTES } from '../modules/audio/audio-upload.config.js';
import { MAX_IMAGE_UPLOAD_BYTES } from '../modules/images/image-upload.config.js';
import { MAX_IMAGE_TO_PDF_UPLOAD_BYTES } from '../modules/pdf/image-to-pdf-upload.config.js';
import { MAX_OFFICE_UPLOAD_BYTES } from '../modules/pdf/office-upload.config.js';
import { MAX_MERGE_FILES, MAX_PDF_UPLOAD_BYTES } from '../modules/pdf/pdf-upload.config.js';
import { MAX_MERGE_MEDIA_FILES, MAX_VIDEO_UPLOAD_BYTES } from '../modules/video/video-upload.config.js';

// Limite de upload por rota, só para a mensagem de erro (ADR-092). O
// Multer responde "File too large" / "Too many files" sem dizer o limite,
// e a maioria dos formulários não mostra o tamanho máximo. Os valores vêm
// das mesmas constantes que configuram o Multer, então não divergem. A
// primeira regra que casar vale: as mais específicas vêm antes.
type UploadLimit = { pattern: RegExp; maxBytes: number; maxFiles: number };

const RULES: UploadLimit[] = [
  { pattern: /\/audio\/(transcribe|subtitle)(\/|$)/, maxBytes: MAX_TRANSCRIPTION_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/audio\//, maxBytes: MAX_AUDIO_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/images\//, maxBytes: MAX_IMAGE_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/pdf\/from-image(\/|$)/, maxBytes: MAX_IMAGE_TO_PDF_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/pdf\/from-(word|spreadsheet|presentation)(\/|$)/, maxBytes: MAX_OFFICE_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/pdf\/merge(\/|$)/, maxBytes: MAX_PDF_UPLOAD_BYTES, maxFiles: MAX_MERGE_FILES },
  { pattern: /\/pdf\//, maxBytes: MAX_PDF_UPLOAD_BYTES, maxFiles: 1 },
  { pattern: /\/media\/merge(\/|$)/, maxBytes: MAX_VIDEO_UPLOAD_BYTES, maxFiles: MAX_MERGE_MEDIA_FILES },
  { pattern: /\/media\/sound-sticker(\/|$)/, maxBytes: MAX_AUDIO_UPLOAD_BYTES, maxFiles: 2 },
  { pattern: /\/media\//, maxBytes: MAX_VIDEO_UPLOAD_BYTES, maxFiles: 1 },
];

export function uploadLimitFor(path: string): UploadLimit | undefined {
  const pathname = path.split('?')[0];
  return RULES.find((rule) => rule.pattern.test(pathname));
}

export function formatMegabytes(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}
